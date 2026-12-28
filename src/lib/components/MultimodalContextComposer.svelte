<script lang="ts">
	import { sharingTexts } from '$lib/i18n/sharing-page';
	import { t } from '$lib/i18n';
	import {
		createContextAttachments,
		type ContextAttachments
	} from '$lib/chat/context-attachments.svelte';
	import type { ImageAttachment, UrlContext, VideoAttachment } from '$lib/types/multimodal';

	let {
		kept,
		onReady,
		onClose
	}: {
		/** What was chosen stays here while something else is open. */
		kept: { attachments?: ContextAttachments };
		onReady: (context: {
			images: ImageAttachment[];
			videos: VideoAttachment[];
			urlContext?: UrlContext;
		}) => void;
		onClose: () => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	const attachments = (kept.attachments ??= createContextAttachments());
	let url = $state('');
	/** Nothing leaves this machine for a link before somebody has asked for that. */
	let linkWaits = $state(false);
	let fileInput = $state<HTMLInputElement | null>(null);

	/** The link that is in the preview. */
	let fetched = $state('');
	async function fetchPreview() {
		linkWaits = false;
		const asked = url.trim();
		if (await attachments.fetchPreview(asked)) fetched = asked;
	}

	const context = $derived({
		images: attachments.images,
		videos: attachments.videos,
		urlContext: attachments.preview || undefined
	});
	/** What would go along if the message were sent now. */
	export const chosen = () => (attachments.hasAny ? $state.snapshot(context) : null);
	/** Whether there is a link or a photo that would be left behind. Says so if there is one. */
	export function isWaiting() {
		linkWaits = Boolean(url.trim()) && url.trim() !== fetched;
		return linkWaits || attachments.isReading;
	}
</script>

<div class="mb-3 rounded-2xl border border-cyan-glow/25 bg-cyan-glow/5 p-4">
	<div class="flex items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-semibold text-pale-silver">{sharingTexts.sharing.addVisual}</h2>
			<p class="mt-1 text-xs text-slate-gray">
				{sharingTexts.sharing.addVisualNote}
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

	<div class="mt-3 flex flex-wrap gap-2">
		<input
			bind:this={fileInput}
			type="file"
			accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
			multiple
			class="hidden"
			onchange={attachments.handleFileInput}
		/>
		<button
			type="button"
			{@attach (button) => button.focus()}
			onclick={() => fileInput?.click()}
			class="rounded-lg border border-slate-gray/15 px-3 py-2 text-xs text-pale-silver hover:border-cyan-glow/50"
		>
			{sharingTexts.sharing.addImageOrVideo}
		</button>
		<span class="self-center text-xs text-slate-gray">{sharingTexts.sharing.mediaLimits}</span>
	</div>
	{#if attachments.images.length}
		<div class="mt-3 flex flex-wrap gap-2">
			{#each attachments.images as image (image.id)}
				<div
					class="relative overflow-hidden rounded-xl border border-slate-gray/15 bg-deep-navy/60"
				>
					<img
						src={image.dataUrl}
						alt={sharingTexts.sharing.selectedNamed(image.name)}
						class="h-20 w-20 object-cover"
					/>
					<button
						type="button"
						onclick={() => attachments.removeImage(image.id)}
						aria-label={sharingTexts.sharing.removeNamed(image.name)}
						class="absolute top-1 right-1 rounded bg-deep-navy/80 px-1.5 py-0.5 text-xs text-soft-white"
					>
						{t.common.remove}
					</button>
				</div>
			{/each}
		</div>
	{/if}
	{#if attachments.videos.length}
		<div class="mt-3">
			{#each attachments.videos as video (video.id)}
				<div
					class="relative max-w-xs overflow-hidden rounded-xl border border-slate-gray/15 bg-deep-navy/60"
				>
					<video src={video.dataUrl} controls class="aspect-video w-full object-cover">
						<track kind="captions" />
					</video>
					<div class="flex items-center justify-between gap-2 px-2 py-1.5">
						<span class="truncate text-xs text-slate-gray">{video.name}</span>
						<button
							type="button"
							onclick={() => attachments.removeVideo(video.id)}
							aria-label={sharingTexts.sharing.removeNamed(video.name)}
							class="text-xs text-soft-white"
						>
							{t.common.remove}
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}

	<div class="mt-4 border-t border-slate-gray/10 pt-3">
		<label class="text-xs font-semibold text-pale-silver" for="context-url">
			{sharingTexts.sharing.linkPreview}
		</label>
		<div class="mt-1.5 flex gap-2">
			<input
				id="context-url"
				bind:value={url}
				autocomplete="off"
				placeholder="https://example.com/post"
				class="min-w-0 flex-1 rounded-xl border border-slate-gray/15 bg-deep-navy/70 px-3 py-2 text-xs text-soft-white focus:border-cyan-glow/50"
			/>
			<button
				type="button"
				onclick={fetchPreview}
				disabled={!url.trim() || attachments.isPreviewing}
				class="rounded-xl border border-cyan-glow/35 px-3 py-2 text-xs text-cyan-ink disabled:opacity-45"
			>
				{attachments.isPreviewing
					? sharingTexts.sharing.fetching
					: sharingTexts.sharing.fetchPreview}
			</button>
		</div>
		<p class="mt-1.5 text-xs text-slate-gray">
			{sharingTexts.sharing.fetchNote}
		</p>
		{#if attachments.preview}
			<div class="mt-2 rounded-xl border border-slate-gray/10 bg-deep-navy/45 p-3">
				<div class="flex items-start justify-between gap-2">
					<p class="text-xs font-semibold text-pale-silver">{attachments.preview.title}</p>
					<button
						type="button"
						onclick={attachments.removePreview}
						aria-label={sharingTexts.sharing.removePreview}
						class="text-xs text-slate-gray hover:text-pale-silver"
					>
						{t.common.remove}
					</button>
				</div>
				<p class="mt-1 line-clamp-3 text-xs text-slate-gray">{attachments.preview.content}</p>
			</div>
		{/if}
	</div>
	{#if attachments.isReading}
		<p role="status" class="mt-2 text-xs text-slate-gray">{sharingTexts.sharing.reading}</p>
	{/if}
	{#if attachments.error || linkWaits}
		<p role="alert" class="mt-2 text-xs text-soft-red">
			{linkWaits ? sharingTexts.sharing.linkWaits : attachments.error}
		</p>
	{/if}
	<div class="mt-4 flex justify-end gap-2">
		<button type="button" onclick={onClose} class="rounded-lg px-3 py-2 text-xs text-slate-gray">
			{t.common.cancel}
		</button><button
			type="button"
			onclick={() => {
				if (!isWaiting()) onReady(context);
			}}
			disabled={!attachments.hasAny || attachments.isReading}
			class="rounded-lg bg-cyan-glow px-3 py-2 text-xs font-semibold text-deep-navy disabled:opacity-45"
		>
			{sharingTexts.sharing.useForNext}
		</button>
	</div>
</div>
