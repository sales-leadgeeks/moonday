<script lang="ts">
	import { resolve } from '$app/paths';
	import { GUIDES } from '$lib/reflections/guides';
</script>

<section aria-labelledby="guides-heading">
	<h2 id="guides-heading" class="text-sm font-bold text-soft-white">
		Reflect with a few questions
	</h2>
	<p class="mt-1 text-sm text-slate-gray">
		A few minutes each. Leave whenever you like, and keep only what you want to keep.
	</p>
	<ul class="mt-4 grid gap-3 sm:grid-cols-2">
		{#each GUIDES as guide (guide.kind)}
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
