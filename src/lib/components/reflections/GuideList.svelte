<script lang="ts">
	import { reflectTexts } from '$lib/i18n/reflect-page';
	import { resolve } from '$app/paths';
	import { guideNames } from '$lib/reflections/names';
</script>

<section aria-labelledby="guides-heading">
	<h2 id="guides-heading" class="text-sm font-bold text-soft-white">
		{reflectTexts.reflect.title}
	</h2>
	<p class="mt-1 text-sm text-slate-gray">
		{reflectTexts.reflect.intro}
	</p>
	<ul class="mt-4 grid gap-3 sm:grid-cols-2">
		{#each guideNames() as guide (guide.kind)}
			<li>
				<a
					href={resolve('/(app)/journal/reflect/[kind]', { kind: guide.kind })}
					class="cinematic-card block h-full rounded-2xl p-4 transition-colors duration-300 hover:border-cyan-glow/30"
				>
					<span class="block text-sm font-bold text-soft-white">{guide.title}</span>
					<span class="mt-1 block text-sm text-slate-gray">{guide.purpose}</span>
				</a>
			</li>
		{/each}
	</ul>
</section>
