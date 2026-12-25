<script lang="ts">
	import { t } from '$lib/i18n';
	let {
		value = $bindable(''),
		label,
		hint,
		autocomplete = 'off',
		disabled = false,
		onEnter
	}: {
		value?: string;
		label: string;
		hint?: string;
		autocomplete?: 'off' | 'new-password' | 'current-password';
		disabled?: boolean;
		/** Where it stands in no form that would be sent. */
		onEnter?: () => void;
	} = $props();

	const id = $props.id();
	let visible = $state(false);
</script>

<div class="space-y-1.5">
	<label for={id} class="block text-xs font-semibold text-pale-silver">{label}</label>
	<div class="flex gap-2">
		<input
			{id}
			bind:value
			type={visible ? 'text' : 'password'}
			{autocomplete}
			{disabled}
			spellcheck="false"
			onkeydown={(event) => {
				if (event.key !== 'Enter' || !onEnter) return;
				event.preventDefault();
				onEnter();
			}}
			aria-describedby={hint ? `${id}-hint` : undefined}
			class="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white"
		/>
		<button
			type="button"
			onclick={() => (visible = !visible)}
			aria-pressed={visible}
			aria-controls={id}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-3 text-xs font-semibold text-pale-silver transition-colors hover:border-violet-glow/50"
		>
			{visible ? t.common.hide : t.common.show}
		</button>
	</div>
	{#if hint}
		<p id="{id}-hint" class="text-xs text-slate-gray">{hint}</p>
	{/if}
</div>
