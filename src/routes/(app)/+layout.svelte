<script lang="ts">
	import { t } from '$lib/i18n';
	import AvatarMoon from '$lib/components/AvatarMoon.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { browser } from '$app/environment';
	import { navigating, page } from '$app/state';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { dictation } from '$lib/voice/dictation.svelte';
	import { speech } from '$lib/voice/speech.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { loadSupportRulesWhenIdle } from '$lib/stores/support.svelte';
	import { applyTheme, resolveTheme } from '$lib/theme/theme';
	import { describeError, watchServer } from '$lib/api/client';
	import { beforeLeavingAtLast } from '$lib/auth/leaving';
	import { signOut } from '$lib/auth/session';
	import AppServices from '$lib/components/AppServices.svelte';
	import ConnectionBanner from '$lib/components/ConnectionBanner.svelte';
	import BreatheWithMe from '$lib/components/BreatheWithMe.svelte';
	import SupportDialog from '$lib/components/SupportDialog.svelte';
	import SupportLink from '$lib/components/SupportLink.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import Trouble from '$lib/components/Trouble.svelte';
	import { resolveRoute } from '$app/paths';
	import { afterNavigate } from '$app/navigation';
	import { onMount, untrack, type Component } from 'svelte';
	import { keepFocus } from '$lib/focus-keeper';
	import { scrollBackTo } from '$lib/scroll-back';
	import {
		Bookmark,
		HeartHandshake,
		Home,
		MessageCircle,
		NotebookTabs,
		Search,
		Settings
	} from 'lucide-svelte';

	import type { Snapshot } from './$types';

	let { children, data } = $props();

	// The same for everybody and for as long as the server runs, so once is enough.
	settingsStore.offer = untrack(() => data.ai);

	// Navigation items
	const navItems = [
		{
			href: '/',
			label: t.app.navHome,
			Icon: Home
		},
		{
			href: '/chat',
			label: t.app.navChat,
			Icon: MessageCircle
		},
		{
			href: '/journal',
			label: t.app.navJournal,
			Icon: NotebookTabs
		},
		{
			href: '/memories',
			label: t.app.navMemories,
			Icon: Bookmark
		},
		{
			href: '/settings',
			label: t.app.navSettings,
			Icon: Settings
		}
	] as const;

	const railItemClass = 'short:h-auto short:max-h-12 short:min-h-[34px] short:w-full short:flex-1';

	/** How the shortcut is written on this keyboard. The server cannot know, so it leaves it out. */
	const shortcut = browser ? (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K') : '';

	// Extract active pathname helper
	let currentPath = $derived(page.url.pathname);

	// Where we are heading, if a navigation is in flight. Routes with a server load
	// (currently /settings) can take a moment, and without this the whole shell just
	// sits there looking frozen.
	let pendingPath = $derived(navigating.to?.url.pathname ?? null);
	// A page that asks the server itself would wait for ever for one that has fallen asleep, and say nothing.
	$effect(() => {
		if (navigating.to) return watchServer(() => {});
	});

	// Highlight the destination immediately, but leave aria-current on the page that
	// is actually rendered so assistive tech is not told we have arrived early.
	let highlightPath = $derived(pendingPath ?? currentPath);

	// Home and chat mount their own live moon (hero / chat header). Everywhere else the
	// shell provides it, so exactly one animated moon is ever on screen.
	let routeHasOwnMoon = $derived(currentPath === '/' || currentPath.startsWith('/chat'));
	let isChatRoute = $derived(currentPath.startsWith('/chat'));
	/** There the history comes before the message field, with three stops for each conversation. */
	const leadsToMessage = $derived(isChatRoute && !page.error);

	// One way only: dictation and speech know what they do; the moon mirrors it.
	$effect(() => {
		uiStore.setMicListening(dictation.isListening);
		uiStore.setVoiceSpeaking(speech.isSpeaking);
	});

	// Theme: re-resolve whenever the preference changes; while following the system,
	// also react to the OS flipping between light and dark.
	$effect(() => {
		const pref = settingsStore.theme;
		const mq = window.matchMedia('(prefers-color-scheme: light)');
		applyTheme(document, resolveTheme(pref, mq.matches));
		if (pref !== 'system') return;
		const onChange = (e: MediaQueryListEvent) =>
			applyTheme(document, resolveTheme(pref, e.matches));
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	onMount(keepFocus);
	/** For words that no form on the page knows of. Without a server it cannot be loaded, and nobody can sign out either. */
	type Asked = { forgets: boolean; answer: (mayLeave: boolean) => void };
	let LeavingGuard = $state.raw<Component<Asked> | null>(null);
	let asked = $state.raw<Asked | null>(null);
	onMount(() =>
		beforeLeavingAtLast(async ({ forgets }) => {
			const guard = await import('$lib/components/LeavingGuard.svelte').catch(() => null);
			if (!guard) return true;
			LeavingGuard = guard.default;
			const mayLeave = await new Promise<boolean>((answer) => (asked = { forgets, answer }));
			asked = null;
			return mayLeave;
		})
	);
	onMount(loadSupportRulesWhenIdle);

	// The pages scroll inside this frame, which stays when one follows the other. SvelteKit looks after the window only.
	let content = $state<HTMLElement>();
	afterNavigate(({ type, from, to }) => {
		if (type === 'enter' || type === 'popstate' || to?.url.hash) return;
		if (from?.url.pathname !== to?.url.pathname) content?.scrollTo({ top: 0, behavior: 'instant' });
	});
	export const snapshot: Snapshot<number> = {
		capture: () => content?.scrollTop ?? 0,
		restore: (top) => content && scrollBackTo(content, top)
	};

	let paletteWanted = $state(false);
	$effect(() => {
		if (uiStore.paletteOpen) paletteWanted = true;
	});

	async function leave() {
		try {
			await signOut();
		} catch (error) {
			uiStore.setNotice(describeError(error, t.common.stillSignedIn), 'error');
		}
	}

	function matchesRoute(path: string, href: string) {
		return path === href || (href !== '/' && path.startsWith(href));
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey)
			return;
		event.preventDefault();
		uiStore.paletteOpen = !uiStore.paletteOpen;
	}}
/>

{#if asked}<LeavingGuard {...asked} />{/if}
<div
	class="app-shell relative flex h-dvh flex-col overflow-hidden bg-deep-navy text-soft-white antialiased md:flex-row short:flex-row"
>
	<a
		href={leadsToMessage ? '#message' : '#content'}
		class="fixed top-2 left-2 z-50 -translate-y-20 rounded-xl bg-cyan-glow px-4 py-3 text-sm font-bold text-deep-navy focus:translate-y-0"
	>
		{leadsToMessage ? t.app.skipToMessage : t.app.skipToContent}
	</a>
	{#if navigating.to}
		<div class="nav-progress" role="status" aria-label={t.app.loadingPage}></div>
	{/if}

	<!-- Left Sidebar (Desktop) -->
	<aside
		class="relative z-10 hidden w-55 flex-shrink-0 flex-col overflow-y-auto border-r border-cyan-glow/10 bg-surface-sunken/80 p-5 backdrop-blur-xl select-none md:flex short:hidden"
	>
		<!-- App Brand Header -->
		<div class="mb-6 flex items-center gap-2">
			<span class="font-display text-xl font-extrabold tracking-[0.08em] text-soft-white">
				MOONDAY
			</span>
		</div>

		<!-- Global Avatar Space -->
		<div
			class="dark-section my-4 flex flex-col items-center justify-center rounded-[2rem] px-3 py-4"
		>
			{#if !routeHasOwnMoon}
				<div class="flex h-28 w-28 items-center justify-center">
					<AvatarMoon />
				</div>
			{/if}
			<div class="text-center {routeHasOwnMoon ? '' : 'mt-4'}">
				<span class="eyebrow block">{t.common.companion}</span>
				<span class="text-sm font-bold text-soft-white">{characterStore.activeCharacter.name}</span>
				<span
					class="mt-1 flex items-center justify-center gap-1.5 text-xs text-cyan-ink capitalize"
				>
					<span
						class="h-1.5 w-1.5 rounded-full bg-cyan-glow shadow-[0_0_10px_var(--color-cyan-glow)]"
					></span>
					{uiStore.activityLabel}
				</span>
			</div>
		</div>

		<button
			type="button"
			onclick={() => (uiStore.paletteOpen = true)}
			aria-haspopup="dialog"
			aria-keyshortcuts="Control+K Meta+K"
			class="mt-1 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-gray/15 bg-deep-navy/40 px-3.5 text-sm text-slate-gray transition-colors hover:border-cyan-glow/30 hover:text-soft-white"
		>
			<Search size={16} class="shrink-0" aria-hidden="true" />
			<span class="flex-1 text-left">{t.app.openSearch}</span>
			<kbd class="font-sans text-xs" aria-hidden="true">{shortcut}</kbd>
		</button>

		<!-- Navigation Menu -->
		<nav class="mt-3 flex-1 space-y-1.5" aria-label={t.app.mainNavigation}>
			{#each navItems as item (item.href)}
				{@const isActive = matchesRoute(currentPath, item.href)}
				{@const isHighlighted =
					matchesRoute(highlightPath, item.href) ||
					(item.href === '/settings' && matchesRoute(highlightPath, '/privacy'))}
				<a
					href={resolveRoute(item.href)}
					aria-current={isActive ? 'page' : undefined}
					class="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-300 {isHighlighted
						? 'border border-cyan-glow/20 bg-cyan-glow/12 text-cyan-ink shadow-[0_0_24px_color-mix(in_srgb,var(--color-glow-cyan)_8%,transparent)]'
						: 'border border-transparent text-pale-silver hover:bg-soft-white/5 hover:text-soft-white'}"
				>
					<item.Icon
						size={16}
						class="flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
					/>
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>

		<!-- Bottom Footer / Info -->
		<div class="mt-auto border-t border-cyan-glow/10 pt-4">
			<p class="text-xs leading-relaxed text-slate-gray">
				<a
					href={resolveRoute('/privacy')}
					class="underline decoration-slate-gray/40 underline-offset-4 transition-colors hover:text-soft-white"
				>
					{t.app.privateByDesign}
				</a><br />
				{#if data.account}
					<span class="text-pale-silver">{t.app.signedInAs(data.account.username)}</span>
				{:else}
					<span class="text-pale-silver">{t.app.yourOrbit}</span>
				{/if}
			</p>
			{#if data.account}
				<button
					type="button"
					onclick={leave}
					class="mt-2 min-h-9 cursor-pointer text-xs font-semibold text-slate-gray underline decoration-slate-gray/40 underline-offset-4 transition-colors hover:text-soft-white"
				>
					{t.app.signOut}
				</button>
			{/if}
		</div>
	</aside>

	<!-- Mobile Header Bar -->
	<header
		class="z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-cyan-glow/10 bg-surface-sunken/90 px-4 backdrop-blur-xl select-none md:hidden short:hidden"
	>
		<div class="flex items-center gap-2">
			<span class="font-display text-lg font-extrabold tracking-[0.08em] text-soft-white">
				MOONDAY
			</span>
		</div>
		<div class="flex min-w-0 items-center gap-3">
			<span class="truncate text-xs font-semibold text-slate-gray capitalize">
				{characterStore.activeCharacter.name}
			</span>
			<button
				type="button"
				onclick={() => (uiStore.paletteOpen = true)}
				aria-haspopup="dialog"
				aria-label={t.app.search}
				class="icon-button shrink-0 text-slate-gray hover:text-soft-white"
			>
				<Search size={18} aria-hidden="true" />
			</button>
			{#if !routeHasOwnMoon}
				<div class="h-10 w-10 shrink-0">
					<AvatarMoon detail="compact" />
				</div>
			{/if}
		</div>
	</header>

	<!-- Main App Content Area -->
	<main
		id="content"
		bind:this={content}
		tabindex="-1"
		class="relative z-[1] flex min-h-0 min-w-0 flex-1 scroll-pt-4 flex-col overflow-y-auto outline-none md:pb-0 short:pb-0 {isChatRoute
			? 'pb-[calc(4rem+env(safe-area-inset-bottom))]'
			: 'scroll-pb-[calc(5.5rem+env(safe-area-inset-bottom))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:scroll-pb-4 short:scroll-pb-4'}"
	>
		<div class="sticky top-0 z-20"><ConnectionBanner /></div>
		<!-- Chat fits the screen and scrolls inside itself. Every other page keeps its full height, or the
		     space kept free for the bottom navigation would not come after its end. -->
		<div
			class="mx-auto flex w-full flex-col {isChatRoute
				? 'min-h-0 max-w-[1800px] flex-1 p-0 md:p-5 short:p-0'
				: 'max-w-4xl flex-[1_0_auto] px-4 py-4 sm:px-6 md:px-8 md:py-8'}"
		>
			{@render children()}
			{#if !isChatRoute || page.error}
				<!-- No check notices everything, so the way to people who can help is on every page. -->
				<p class="mt-auto pt-10 text-center text-xs text-slate-gray">
					<SupportLink class="min-h-11 px-3 hover:text-pale-silver" />
				</p>
			{/if}
		</div>
	</main>

	<Notice />

	<!-- Navigation: along the bottom of a phone, and down the side of a window without height. -->
	<nav
		aria-label={t.app.mainNavigation}
		class="fixed right-0 bottom-0 left-0 z-40 flex h-[calc(4rem+env(safe-area-inset-bottom))] items-center justify-around border-t border-cyan-glow/10 bg-surface-sunken/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl select-none md:hidden short:static short:order-first short:flex short:h-auto short:w-[calc(52px+env(safe-area-inset-left))] short:shrink-0 short:flex-col short:overflow-y-auto short:border-t-0 short:border-r short:px-0 short:pb-0 short:pl-[env(safe-area-inset-left)]"
	>
		{#each navItems as item (item.href)}
			{@const isActive = matchesRoute(currentPath, item.href)}
			{@const isHighlighted =
				matchesRoute(highlightPath, item.href) ||
				(item.href === '/settings' && matchesRoute(highlightPath, '/privacy'))}
			<a
				href={resolveRoute(item.href)}
				aria-current={isActive ? 'page' : undefined}
				title={item.label}
				class="flex h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-xl text-[length:min(var(--text-xs),3.4vw)] transition-all duration-300 {railItemClass}"
				class:text-cyan-ink={isHighlighted}
				class:font-bold={isHighlighted}
				class:text-slate-gray={!isHighlighted}
			>
				<item.Icon size={20} strokeWidth={2} class="mb-0.5 short:mb-0" aria-hidden="true" />
				<span class="short:sr-only">{item.label}</span>
			</a>
		{/each}
		<button
			type="button"
			onclick={() => (uiStore.paletteOpen = true)}
			aria-haspopup="dialog"
			aria-label={t.app.search}
			title={t.app.search}
			class="hidden cursor-pointer items-center justify-center text-slate-gray hover:text-soft-white short:flex {railItemClass}"
		>
			<Search size={20} aria-hidden="true" />
		</button>
		<button
			type="button"
			onclick={() => uiStore.openSupport()}
			aria-haspopup="dialog"
			aria-label={t.support.needAPerson}
			title={t.support.needAPerson}
			class="hidden cursor-pointer items-center justify-center text-slate-gray hover:text-soft-white short:flex {railItemClass}"
		>
			<HeartHandshake size={20} aria-hidden="true" />
		</button>
	</nav>

	<AppServices />
	<SupportDialog />
	<BreatheWithMe bind:open={uiStore.breatheOpen} />
	<!-- Loaded when it is first wanted, like the tour: most visits need neither. -->
	{#if paletteWanted}
		{#await import('$lib/components/palette/CommandPalette.svelte') then { default: CommandPalette }}
			<CommandPalette />
		{:catch}
			<Modal
				bind:open={uiStore.paletteOpen}
				aria-label={t.app.search}
				class="m-auto w-full max-w-lg p-4"
			>
				<Trouble text={t.errors.noServer} onRetry={() => location.reload()} />
			</Modal>
		{/await}
	{/if}

	<!-- `ready` stays false on the server and until stored settings are loaded, so the
	     tour never flashes for someone who has already finished it. -->
	{#if settingsStore.ready && !settingsStore.onboardingCompleted && uiStore.tour.awayOn !== (pendingPath ?? currentPath)}
		{#await import('$lib/components/Onboarding.svelte') then { default: Onboarding }}
			<Onboarding />
		{/await}
	{/if}
</div>

<style>
	.nav-progress {
		position: fixed;
		inset-inline: 0;
		top: 0;
		z-index: 60;
		height: 2px;
		background: linear-gradient(90deg, transparent, var(--color-cyan-glow), transparent);
		animation: nav-progress-sweep 1.1s ease-in-out infinite;
	}

	@keyframes nav-progress-sweep {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(100%);
		}
	}

	/* The global reduced-motion block only clamps duration, which would leave this
	   invisible. Show a steady bar instead of a sweeping one. */
	@media (prefers-reduced-motion: reduce) {
		.nav-progress {
			animation: none;
			background: var(--color-cyan-glow);
			opacity: 0.75;
		}
	}
</style>
