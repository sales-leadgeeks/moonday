<script lang="ts">
	import AvatarMoonStatic from './AvatarMoonStatic.svelte';
	import { t } from '$lib/i18n';

	/**
	 * Something is on its way. It fades in only after a moment, because most answers come sooner than somebody
	 * could read it.
	 */
	let { text = t.common.looking, class: className = '' }: { text?: string; class?: string } =
		$props();
</script>

<div role="status" class="waiting flex items-center gap-3 text-sm text-slate-gray {className}">
	<span class="h-7 w-7 shrink-0 opacity-80" aria-hidden="true"><AvatarMoonStatic /></span>
	{text}
</div>

<style>
	.waiting {
		animation: appear 0.4s ease-out 0.35s backwards;
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
