<script lang="ts">
	import { memoryTexts } from '$lib/i18n/memories-page';
	import { t } from '$lib/i18n';
	import { MEMORY_TYPE_ORDER, memoryTypeLabel } from '$lib/memory/labels';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { supportFor } from '$lib/stores/support.svelte';
	import { tellIfCut } from '$lib/text/cut';
	import type { Memory } from '$lib/stores/memory.svelte';

	type Fields = Pick<Memory, 'title' | 'content' | 'type' | 'importance'>;

	/** Writes or corrects one memory. `onSave` says whether it worked; if not, the form stays as it is. */
	let {
		initial,
		saveLabel,
		onSave,
		onCancel
	}: {
		initial: Fields;
		saveLabel: string;
		onSave: (fields: Fields) => Promise<boolean>;
		onCancel: () => void;
	} = $props();

	// The form starts from what is given and then belongs to the user.
	// svelte-ignore state_referenced_locally
	let fields = $state<Fields>({ ...initial });
	// svelte-ignore state_referenced_locally
	const opened = { title: initial.title, content: initial.content };
	/** Until the server has answered, `initial` shows what is being saved here. */
	let isSaving = $state(false);
	/** Somebody changed it on another device while this form was open. Whoever saves now should know what they replace. */
	const isNewer = $derived(
		!isSaving && (initial.title !== opened.title || initial.content !== opened.content)
	);
	let error = $state<string | null>(null);
	const id = $props.id();
	/** Only for what is being written now, not for an old memory that is opened. */
	const support = $derived(
		fields.content === initial.content && fields.title === initial.title
			? null
			: supportFor(`${fields.title}\n${fields.content}`)
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (isSaving) return;
		const title = fields.title.trim();
		const content = fields.content.trim();
		if (!title || !content) {
			error = memoryTexts.memories.notEmpty;
			return;
		}
		error = null;
		isSaving = true;
		await onSave({ ...fields, title, content });
		isSaving = false;
	}

	const inputClass =
		'w-full p-2 text-sm rounded-lg bg-deep-navy border border-slate-gray/10 text-soft-white focus:border-violet-glow/30';
	const labelClass = 'block text-xs uppercase font-bold text-slate-gray';
</script>

<UnsavedGuard
	dirty={(['title', 'content', 'type', 'importance'] as const).some(
		(name) => fields[name] !== initial[name]
	)}
/>
<form onsubmit={submit} class="space-y-4">
	{#if isNewer}
		<div class="rounded-xl border border-moon-yellow/25 bg-moon-yellow/8 px-3 py-2 text-sm">
			<p class="text-xs font-semibold text-pale-silver">{memoryTexts.memories.saysNow}</p>
			<p class="mt-1 font-semibold text-soft-white">{initial.title}</p>
			<p class="leading-relaxed whitespace-pre-wrap text-pale-silver">{initial.content}</p>
		</div>
	{/if}
	<div class="space-y-1">
		<label for="{id}-title" class={labelClass}>{memoryTexts.memories.titleField}</label>
		<input
			id="{id}-title"
			type="text"
			maxlength="255"
			autocomplete="off"
			bind:value={fields.title}
			{@attach (field) => field.focus()}
			class={inputClass}
			aria-invalid={error !== null && !fields.title.trim()}
			aria-describedby={error ? `${id}-error` : undefined}
		/>
	</div>
	<div class="space-y-1">
		<label for="{id}-content" class={labelClass}>{memoryTexts.memories.content}</label>
		<textarea
			id="{id}-content"
			rows="3"
			maxlength="5000"
			onpaste={tellIfCut}
			bind:value={fields.content}
			class="{inputClass} field-sizing-content max-h-[50dvh] min-h-20 resize-y"
			aria-invalid={error !== null && !fields.content.trim()}
			aria-describedby={error ? `${id}-error` : undefined}></textarea>
	</div>
	<!-- Where somebody is looking who writes, also on a phone. -->
	<SupportNotice {support} />
	<div class="grid grid-cols-2 gap-4">
		<div class="space-y-1">
			<label for="{id}-type" class={labelClass}>{memoryTexts.memories.category}</label>
			<select id="{id}-type" bind:value={fields.type} class="select-dark w-full text-sm">
				{#each MEMORY_TYPE_ORDER as value (value)}
					<option {value}>{memoryTypeLabel(value)}</option>
				{/each}
			</select>
		</div>
		<div class="space-y-1">
			<label for="{id}-importance" class={labelClass}>
				{memoryTexts.memories.importanceField(fields.importance)}
			</label>
			<input
				id="{id}-importance"
				type="range"
				min="1"
				max="10"
				bind:value={fields.importance}
				class="range-dark"
			/>
		</div>
	</div>
	{#if error}
		<p id="{id}-error" role="alert" class="text-xs text-soft-red">{error}</p>
	{/if}
	<div class="flex justify-end gap-2 pt-2 select-none">
		<button
			type="button"
			onclick={onCancel}
			class="min-h-11 cursor-pointer rounded-lg border border-slate-gray/10 px-3 text-sm font-semibold text-pale-silver hover:bg-slate-gray/10 md:min-h-9"
		>
			{t.common.cancel}
		</button>
		<button
			type="submit"
			disabled={isSaving}
			class="primary-action min-h-11 cursor-pointer rounded-lg px-4 text-sm font-bold disabled:opacity-60 md:min-h-9"
		>
			{isSaving ? t.common.saving : saveLabel}
		</button>
	</div>
</form>
