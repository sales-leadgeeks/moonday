<script lang="ts">
	import { CircleAlert, CircleCheck, X } from 'lucide-svelte';
	import { t } from '$lib/i18n';
	import { uiStore } from '$lib/stores/ui.svelte';

	/**
	 * What just worked or did not. The region is always there, because a screen reader only notices what
	 * changes in one it knows. A popover is drawn above everything, open dialogs included.
	 */
	const notice = $derived(uiStore.notice);
	const COLORS = {
		error:
			'border-soft-red/40 bg-[color-mix(in_srgb,var(--color-soft-red)_18%,var(--color-surface))]',
		info: 'border-cyan-glow/40 bg-[color-mix(in_srgb,var(--color-cyan-glow)_18%,var(--color-surface))]',
		success:
			'border-calm-green/40 bg-[color-mix(in_srgb,var(--color-calm-green)_18%,var(--color-surface))]'
	};

	/** Whatever is shown last is on top. Below a dialog that was opened after it, it would be dim and still be in the way. */
	function showOnTop(element: HTMLElement) {
		void uiStore.coveredBy;
		element.hidePopover();
		element.showPopover();
	}
</script>

<div role="status" aria-live={notice?.tone === 'error' ? 'assertive' : 'polite'}>
	{#key notice}
		{#if notice}
			<div
				popover="manual"
				data-notice
				{@attach showOnTop}
				class="inset-auto top-4 right-4 left-4 m-0 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium text-soft-white shadow-2xl sm:left-auto sm:max-w-sm {COLORS[
					notice.tone
				]}"
			>
				{#if notice.tone === 'error'}
					<CircleAlert size={18} class="shrink-0" aria-hidden="true" />
				{:else}
					<CircleCheck size={18} class="shrink-0" aria-hidden="true" />
				{/if}
				<span class="flex-1">{notice.message}</span>
				<button
					type="button"
					onclick={() => uiStore.clearNotice()}
					aria-label={t.app.dismissNotification}
					class="-my-2 -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-gray hover:text-soft-white"
				>
					<X size={16} aria-hidden="true" />
				</button>
			</div>
		{/if}
	{/key}
</div>
