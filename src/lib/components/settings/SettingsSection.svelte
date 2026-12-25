<script lang="ts">
	import type { Snippet } from 'svelte';

	type Surface = 'raised' | 'tinted' | 'danger';

	const surfaceClasses: Record<Surface, string> = {
		raised: 'bg-surface-raised border border-border-subtle',
		tinted: 'bg-soft-dark-blue/40 border border-slate-gray/10',
		danger: 'bg-soft-red/5 border border-soft-red/10'
	};

	let {
		open = $bindable(false),
		id,
		title,
		surface = 'raised',
		titleClass,
		bodyClass = 'pt-3 space-y-4',
		summary,
		icon,
		children
	}: {
		open?: boolean;
		/** Optional id on the `<details>` element (anchor target). */
		id?: string;
		/** Text shown in the `<summary>` row. */
		title: string;
		/** Card background and border. */
		surface?: Surface;
		/** Text color class for the title; defaults to the surface's color. */
		titleClass?: string;
		/** Classes for the collapsible body wrapper. */
		bodyClass?: string;
		/** Replaces the default title span inside `<summary>`. */
		summary?: Snippet;
		/** Replaces the default chevron icon inside `<summary>`. */
		icon?: Snippet;
		children: Snippet;
	} = $props();

	const titleColor = $derived(
		titleClass ?? (surface === 'danger' ? 'text-soft-red' : 'text-soft-white')
	);
	const chevronColor = $derived(surface === 'danger' ? 'text-soft-red/70' : 'text-slate-gray');
</script>

<details
	{id}
	bind:open
	class="settings-section {surfaceClasses[surface as Surface]} rounded-3xl p-5 shadow-xl md:p-6"
>
	<!-- The whole head of the card can be pressed. -->
	<summary class="-m-5 flex cursor-pointer items-center justify-between gap-3 p-5 md:-m-6 md:p-6">
		{#if summary}
			{@render summary()}
		{:else}
			<h2 class="text-sm font-bold {titleColor} tracking-wider uppercase">{title}</h2>
		{/if}
		{#if icon}
			{@render icon()}
		{:else}
			<svg
				class="settings-chevron h-4 w-4 {chevronColor}"
				viewBox="0 0 20 20"
				fill="none"
				aria-hidden="true"
			>
				<path
					d="m5 7.5 5 5 5-5"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		{/if}
	</summary>
	<div class={bodyClass}>
		{@render children()}
	</div>
</details>
