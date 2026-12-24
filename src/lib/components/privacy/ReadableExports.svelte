<div class="space-y-3">
	<p class="text-xs text-slate-gray">
		Everything listed above. The JSON file can be restored here later; the Markdown file is for
		reading. Anyone who has the file can read it, so keep it private.
	</p>
	<div class="flex flex-wrap gap-3">
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			href="/api/export?format=json"
			download
			class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
			>Download JSON</a
		>
		<a
			href="/api/export?format=markdown"
			download
			class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
			>Download Markdown</a
		>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</div>
</div>
