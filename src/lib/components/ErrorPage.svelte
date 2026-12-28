<script lang="ts">
	import { apiSend } from '$lib/api/client';
	import { connection } from '$lib/connection.svelte';
	import { t } from '$lib/i18n';
	import { page } from '$app/state';
	import { invalidateAll } from '$app/navigation';
	import { resolveRoute } from '$app/paths';
	import AvatarMoonStatic from '$lib/components/AvatarMoonStatic.svelte';
	import { Home, RefreshCw } from 'lucide-svelte';

	let retrying = $state(false);
	/** What a page said itself, in the language of the user. The framework only knows English. */
	const why = $derived(
		['Internal Error', 'Not Found'].includes(page.error?.message ?? '') ? '' : page.error?.message
	);

	const copy = $derived.by(() => {
		if (connection.isLost) {
			return { eyebrow: t.app.stalledEyebrow, title: t.app.stalledTitle, body: t.app.serverLost };
		}
		if (page.status === 404) {
			return {
				eyebrow: t.app.notFoundEyebrow,
				title: t.app.notFoundTitle,
				body: t.app.notFoundText
			};
		}
		if (page.status >= 500) {
			return {
				eyebrow: t.app.stalledEyebrow,
				title: t.app.stalledTitle,
				body: t.app.stalledText
			};
		}
		return {
			eyebrow: t.app.unexpectedEyebrow,
			title: t.app.unexpectedTitle,
			body: t.app.unexpectedText
		};
	});

	// "Leave this page open until it is back", it says. The router does not tell why it could not load a page, so that is asked here.
	$effect(() => {
		const look = () => void apiSend('/api/health/live', {}).catch(() => {});
		if (page.status !== 404) look();
		const timer = setInterval(() => connection.isLost && look(), 10_000);
		const stop = connection.onReturn(() => void retry());
		return () => (clearInterval(timer), stop());
	});
	async function retry() {
		retrying = true;
		try {
			await invalidateAll();
			// Where the page itself could not be loaded, only the browser can try again.
			if (page.error) location.reload();
		} finally {
			retrying = false;
		}
	}
</script>

<svelte:head>
	<title>{copy.title} · MOONDAY</title>
</svelte:head>

<div class="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-10 text-center">
	<div class="ambient-panel w-full max-w-md rounded-[2rem] p-8">
		<div class="mx-auto mb-5 h-20 w-20">
			<AvatarMoonStatic />
		</div>

		<span class="eyebrow">{copy.eyebrow}</span>
		<h1 class="mt-2 font-display text-2xl font-bold text-soft-white">{copy.title}</h1>
		<p class="mt-3 text-sm leading-relaxed text-slate-gray">{copy.body}</p>

		<div class="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
			<button
				type="button"
				onclick={retry}
				disabled={retrying}
				class="primary-action inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-[0.98] disabled:cursor-default disabled:opacity-60"
			>
				<RefreshCw size={16} class={retrying ? 'animate-spin' : ''} aria-hidden="true" />
				{retrying ? t.app.tryingAgain : t.common.tryAgain}
			</button>

			<a
				href={resolveRoute('/')}
				data-sveltekit-reload
				class="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-glow/15 px-4 py-2.5 text-sm font-semibold text-pale-silver transition-all duration-300 hover:bg-soft-white/5 hover:text-soft-white active:scale-[0.98]"
			>
				<Home size={16} aria-hidden="true" />
				{t.app.backHome}
			</a>
		</div>

		<p class="mt-6 text-xs text-slate-gray/70">
			{why ? `${page.status} · ${why}` : page.status}
		</p>
	</div>
</div>
