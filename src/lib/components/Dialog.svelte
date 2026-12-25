<script lang="ts">
	import { t } from '$lib/i18n';
	import type { Snippet } from 'svelte';
	import { catchFocus } from '$lib/focus';
	import Modal from './Modal.svelte';

	let {
		open = $bindable(false),
		title,
		description,
		variant = 'default',
		role = 'alertdialog',
		confirmLabel = t.common.confirm,
		cancelLabel = t.common.cancel,
		onconfirm,
		oncancel,
		children,
		footer,
		trigger
	}: {
		open?: boolean;
		title: string;
		description?: string;
		variant?: 'default' | 'destructive';
		/** `alertdialog` for confirmations (default); `dialog` for non-urgent content such as a tour. */
		role?: 'alertdialog' | 'dialog';
		confirmLabel?: string;
		cancelLabel?: string;
		/** May return a promise, so that the focus is not lost with what it removes. */
		onconfirm?: () => unknown;
		oncancel?: () => void;
		children?: Snippet;
		/**
		 * Replaces the default Cancel/Confirm row. `confirm` and `cancel` run the same
		 * paths as the default buttons (callback, close, focus handling). On open, focus
		 * moves to the first enabled button inside this footer.
		 */
		footer?: Snippet<[{ confirm: () => void; cancel: () => void }]>;
		trigger?: Snippet<
			[
				{
					onclick: () => void;
					'aria-haspopup': 'dialog';
					'aria-expanded': boolean;
				}
			]
		>;
	} = $props();

	const uid = $props.id();

	/** What closed it, so that Escape and a click beside it count as "no". */
	let isConfirmed = false;

	function handleConfirm() {
		isConfirmed = true;
		open = false;
		// What it was opened from may leave the page with what was deleted, at once or when that is done.
		void Promise.resolve(onconfirm?.())
			.catch(() => {})
			.then(() => catchFocus('#content'));
	}
	const handleCancel = () => {
		open = false;
	};
</script>

{#if trigger}
	{@render trigger({
		onclick: () => (open = true),
		'aria-haspopup': 'dialog',
		'aria-expanded': open
	})}
{/if}

<Modal
	bind:open
	{role}
	aria-labelledby="{uid}-title"
	aria-describedby={description ? `${uid}-description` : undefined}
	onclose={() => {
		if (!isConfirmed) oncancel?.();
		isConfirmed = false;
	}}
	class="m-auto w-[calc(100%-2rem)] max-w-md"
>
	<div
		class="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-cyan-glow/10 bg-soft-dark-blue p-6 text-soft-white shadow-2xl short:p-4"
	>
		<h2 id="{uid}-title" class="text-lg font-semibold">
			{title}
		</h2>
		{#if description}
			<p id="{uid}-description" class="mt-2 text-sm leading-relaxed text-pale-silver">
				{description}
			</p>
		{/if}
		{#if children}
			<div class="mt-4">
				{@render children()}
			</div>
		{/if}
		{#if footer}
			<!-- In a window with little height it stays in sight while the rest scrolls. -->
			<div class="mt-6 bg-soft-dark-blue short:sticky short:-bottom-4 short:mt-2 short:py-2">
				{@render footer({ confirm: handleConfirm, cancel: handleCancel })}
			</div>
		{:else}
			<!-- What cannot be undone does not get the focus: Enter alone must not do it. -->
			<div class="mt-6 flex justify-end gap-3">
				<!-- svelte-ignore a11y_autofocus -->
				<button
					type="button"
					autofocus={variant === 'destructive'}
					onclick={handleCancel}
					class="min-h-11 rounded-xl px-4 py-2 text-sm font-medium text-pale-silver transition-colors hover:bg-soft-white/5"
				>
					{cancelLabel}
				</button>
				<!-- svelte-ignore a11y_autofocus -->
				<button
					type="button"
					autofocus={variant !== 'destructive'}
					onclick={handleConfirm}
					class="min-h-11 rounded-xl px-4 py-2 text-sm font-semibold text-deep-navy transition-colors {variant ===
					'destructive'
						? 'bg-soft-red/90 hover:bg-soft-red'
						: 'bg-cyan-glow/90 hover:bg-cyan-glow'}"
				>
					{confirmLabel}
				</button>
			</div>
		{/if}
	</div>
</Modal>
