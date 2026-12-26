<script lang="ts">
	import { chooseLanguage } from '$lib/i18n/choose';
	import { currentLocale, type Locale } from '$lib/i18n';

	let { id }: { id: string } = $props();
</script>

<!-- Each language in its own name, so that nobody gets stuck in one they cannot read. -->
<select
	{id}
	value={currentLocale()}
	onchange={async ({ currentTarget }) => {
		if (!(await chooseLanguage(currentTarget.value as Locale)))
			currentTarget.value = currentLocale();
	}}
	class="select-dark mt-1.5 w-full text-sm"
>
	<option value="en" lang="en">English</option>
	<option value="id" lang="id">Bahasa Indonesia</option>
</select>
