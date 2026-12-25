<script lang="ts">
	import { currentLocale, t } from '$lib/i18n';
	import SupportCard from './SupportCard.svelte';

	/** The way to people who can help, for pages without the frame of the application: no dialog, no settings. */
</script>

<details class="mx-auto mt-6 w-full max-w-sm px-4 text-center text-xs text-slate-gray">
	<summary class="min-h-11 cursor-pointer py-3 underline underline-offset-4 hover:text-pale-silver">
		{t.support.needAPerson}
	</summary>
	<div class="text-left"><SupportCard category="anyone" language={currentLocale()} /></div>
</details>
