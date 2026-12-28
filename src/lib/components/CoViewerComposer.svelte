<script lang="ts">
	import { sharingTexts } from '$lib/i18n/sharing-page';
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { CO_VIEWER_MODES, type CoViewerMode } from '$lib/types/co-viewer';
	import { coViewerLettersOver, type CoViewerSubmission } from '$lib/chat/co-viewer-payload';
	import {
		CONTEXT_IMAGE_TYPES,
		createContextAttachments,
		type ContextAttachments
	} from '$lib/chat/context-attachments.svelte';
	import { MAX_CONTEXT_IMAGES } from '$lib/types/multimodal';
	import { linkHost, linkLabel } from '$lib/chat/shared-context';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { Image as ImageIcon, Link as LinkIcon, X } from 'lucide-svelte';

	let {
		content = $bindable(''),
		kept,
		onSubmit,
		onClose,
		isWaiting = false
	}: {
		/** What was seen, in words. */
		content?: string;
		/** Where the pictures and the link stay while this is closed. */
		kept: { attachments?: ContextAttachments };
		/** A reply is being written, and only one is at a time. */
		isWaiting?: boolean;
		/**
		 * Send the submission. The composer stays mounted (attachments intact) until
		 * the parent closes it, so a rejected send can be fixed and resent.
		 */
		onSubmit: (submission: CoViewerSubmission) => Promise<void> | void;
		onClose: () => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	const attachments = (kept.attachments ??= createContextAttachments({ allowVideo: false }));
	let mode = $state<CoViewerMode>('read_the_room');
	let linkOpen = $state(false);
	let linkWaits = $state(false);
	let url = $state('');
	let submitting = $state(false);
	let fileInput = $state<HTMLInputElement | null>(null);

	const lettersOver = $derived(coViewerLettersOver(content, mode));
	const canSubmit = $derived(
		!submitting &&
			lettersOver === 0 &&
			!isWaiting &&
			!attachments.isPreviewing &&
			!attachments.isReading &&
			(Boolean(content.trim()) || attachments.hasAny)
	);
	const imagesFull = $derived(attachments.images.length >= MAX_CONTEXT_IMAGES);

	async function addLink() {
		linkWaits = false;
		if (await attachments.fetchPreview(url)) {
			url = '';
			linkOpen = false;
		}
	}

	async function submit() {
		if (!canSubmit) return;
		// Typed, but nothing leaves this machine for a link before somebody has asked for that.
		linkWaits = linkOpen && Boolean(url.trim());
		if (linkWaits) return;
		submitting = true;
		try {
			await onSubmit({
				content: content.trim(),
				mode,
				images: attachments.images,
				urlContext: attachments.preview
			});
		} finally {
			submitting = false;
		}
	}
</script>

<UnsavedGuard dirty={!submitting && (content.trim() !== '' || attachments.hasAny)} />
<div
	class="mb-3 rounded-2xl border border-violet-glow/25 bg-violet-glow/5 p-4"
	aria-label={chatTexts.chat.bringSomething}
>
	<div class="flex items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-semibold text-pale-silver">{chatTexts.chat.bringSomething}</h2>
			<p class="mt-1 text-xs text-slate-gray">
				{sharingTexts.sharing.pasteIntro}
			</p>
		</div>
		<button
			type="button"
			onclick={onClose}
			class="rounded-lg px-2 py-1 text-xs text-slate-gray hover:text-pale-silver"
		>
			{t.common.close}
		</button>
	</div>

	<textarea
		{@attach (field) => field.focus()}
		bind:value={content}
		rows="4"
		placeholder={sharingTexts.sharing.pastePlaceholder}
		aria-label={sharingTexts.sharing.whatYouSaw}
		class="mt-3 w-full resize-y rounded-xl border border-slate-gray/15 bg-deep-navy/70 p-3 text-sm text-soft-white placeholder:text-slate-gray focus:border-violet-glow/60"
	></textarea>

	{#if lettersOver > 0}
		<p class="mt-1 px-1 text-xs text-soft-red" role="alert">
			{chatTexts.chat.charactersTooMany(lettersOver)}
		</p>
	{/if}

	<div class="mt-2 flex flex-wrap gap-2">
		<button
			type="button"
			onclick={() => {
				linkOpen = !linkOpen;
				linkWaits = false;
			}}
			aria-expanded={linkOpen}
			aria-controls="co-viewer-link"
			class="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-gray/15 px-3 py-1.5 text-xs text-pale-silver hover:border-violet-glow/50 md:min-h-9"
		>
			<LinkIcon size={14} aria-hidden="true" />
			{attachments.preview ? sharingTexts.sharing.replaceLink : sharingTexts.sharing.addLink}
		</button>
		<input
			bind:this={fileInput}
			type="file"
			accept={CONTEXT_IMAGE_TYPES.join(',')}
			multiple
			class="hidden"
			onchange={attachments.handleFileInput}
		/>
		<button
			type="button"
			onclick={() => fileInput?.click()}
			disabled={imagesFull}
			class="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-gray/15 px-3 py-1.5 text-xs text-pale-silver hover:border-violet-glow/50 disabled:opacity-45 md:min-h-9"
		>
			<ImageIcon size={14} aria-hidden="true" />
			{sharingTexts.sharing.addScreenshot}
		</button>
		<span class="self-center text-xs text-slate-gray">{sharingTexts.sharing.screenshotLimits}</span>
	</div>

	{#if linkOpen}
		<div id="co-viewer-link" class="mt-2 flex gap-2">
			<input
				bind:value={url}
				type="url"
				autocomplete="off"
				aria-label={sharingTexts.sharing.linkToPreview}
				placeholder="https://example.com/post"
				onkeydown={(event) => {
					if (event.key === 'Enter' && !event.isComposing) {
						event.preventDefault();
						void addLink();
					}
				}}
				class="min-w-0 flex-1 rounded-xl border border-slate-gray/15 bg-deep-navy/70 px-3 py-2 text-xs text-soft-white focus:border-violet-glow/50"
			/>
			<button
				type="button"
				onclick={addLink}
				disabled={!url.trim() || attachments.isPreviewing}
				class="rounded-xl border border-violet-glow/35 px-3 py-2 text-xs text-pale-silver disabled:opacity-45"
			>
				{attachments.isPreviewing ? sharingTexts.sharing.fetching : sharingTexts.sharing.addPreview}
			</button>
		</div>
		<p class="mt-1.5 text-xs text-slate-gray">
			{sharingTexts.sharing.fetchNote}
		</p>
	{/if}

	{#if attachments.hasAny}
		<div class="mt-3 rounded-xl border border-slate-gray/10 bg-deep-navy/45 p-2.5">
			<ul class="flex flex-wrap gap-2" aria-label={chatTexts.chat.sharedContext}>
				{#if attachments.preview}
					{@const label = linkLabel(attachments.preview)}
					<li
						class="flex max-w-full items-center gap-1.5 rounded-lg border border-slate-gray/15 bg-deep-navy/60 py-1 pr-1 pl-2 text-xs text-pale-silver"
					>
						<LinkIcon size={13} class="shrink-0 text-slate-gray" aria-hidden="true" />
						<span class="min-w-0 truncate">
							<span class="font-semibold">{label}</span>
							<span class="text-slate-gray"> · {linkHost(attachments.preview.url)}</span>
						</span>
						<button
							type="button"
							onclick={attachments.removePreview}
							aria-label={sharingTexts.sharing.removeNamed(label)}
							class="icon-button h-11 w-11 shrink-0 text-slate-gray md:h-7 md:w-7"
						>
							<X size={13} aria-hidden="true" />
						</button>
					</li>
				{/if}
				{#each attachments.images as image (image.id)}
					<li
						class="flex max-w-full items-center gap-1.5 rounded-lg border border-slate-gray/15 bg-deep-navy/60 py-1 pr-1 pl-1 text-xs text-pale-silver"
					>
						<img
							src={image.dataUrl}
							alt={sharingTexts.sharing.screenshotNamed(image.name)}
							class="h-8 w-8 shrink-0 rounded object-cover"
						/>
						<span class="min-w-0 truncate">{image.name}</span>
						<button
							type="button"
							onclick={() => attachments.removeImage(image.id)}
							aria-label={sharingTexts.sharing.removeNamed(image.name)}
							class="icon-button h-11 w-11 shrink-0 text-slate-gray md:h-7 md:w-7"
						>
							<X size={13} aria-hidden="true" />
						</button>
					</li>
				{/each}
			</ul>
			<div class="mt-2 flex flex-wrap items-center justify-between gap-2">
				<p class="text-xs text-slate-gray">{chatTexts.chat.onlyThisReply}.</p>
				<button
					type="button"
					onclick={attachments.clear}
					class="min-h-11 rounded-lg px-2 text-xs text-slate-gray hover:text-pale-silver md:min-h-8"
				>
					{sharingTexts.sharing.clearShared}
				</button>
			</div>
		</div>
	{/if}

	{#if attachments.isReading}
		<p class="mt-2 text-xs text-slate-gray" role="status">{sharingTexts.sharing.reading}</p>
	{/if}
	{#if linkWaits || attachments.error}
		<p class="mt-2 text-xs text-soft-red" role="alert">
			{linkWaits ? sharingTexts.sharing.linkWaits : attachments.error}
		</p>
	{/if}

	<div class="mt-3 flex flex-wrap gap-2">
		{#each CO_VIEWER_MODES as key (key)}
			<button
				type="button"
				onclick={() => (mode = key)}
				aria-pressed={mode === key}
				class="rounded-lg border px-2.5 py-1.5 text-xs transition-colors {mode === key
					? 'border-violet-glow/60 bg-violet-glow/15 text-pale-silver'
					: 'border-slate-gray/15 text-slate-gray hover:border-slate-gray/35 hover:text-pale-silver'}"
				title={sharingTexts.coViewing[`${key}_note`]}
			>
				{sharingTexts.coViewing[key]}
			</button>
		{/each}
	</div>
	<p class="mt-2 text-xs text-slate-gray">{sharingTexts.coViewing[`${mode}_note`]}</p>
	<div class="mt-3 flex justify-end gap-2">
		<button
			type="button"
			onclick={onClose}
			class="rounded-lg px-3 py-2 text-xs text-slate-gray hover:text-pale-silver"
		>
			{t.common.cancel}
		</button>
		<button
			type="button"
			onclick={submit}
			disabled={!canSubmit}
			class="rounded-lg bg-violet-glow px-3 py-2 text-xs font-semibold text-deep-navy disabled:opacity-45"
		>
			{submitting
				? sharingTexts.sharing.sending
				: isWaiting
					? sharingTexts.sharing.stillAnswering
					: sharingTexts.sharing.askMoonday}
		</button>
	</div>
</div>
