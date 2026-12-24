<script lang="ts">
	import { describeError } from '$lib/api/client';
	import { onMount } from 'svelte';
	import { signIn } from '$lib/auth/session';
	import AvatarMoonStatic from '$lib/components/AvatarMoonStatic.svelte';
	import { followOtherTabs } from '$lib/tabs';

	let { data } = $props();
	onMount(followOtherTabs);

	let username = $state('');
	let password = $state('');
	let isSigningIn = $state(false);
	let error = $state<string | null>(null);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (isSigningIn) return;
		isSigningIn = true;
		error = null;
		try {
			await signIn(username, password);
			// A full load, so nothing from before signing in stays in memory.
			window.location.assign(data.next);
		} catch (reason) {
			error = describeError(reason, 'MOONDAY could not be reached. Is it running?');
			password = '';
			isSigningIn = false;
		}
	}
</script>

<svelte:head>
	<title>Sign in · MOONDAY</title>
</svelte:head>

<main
	class="flex min-h-dvh flex-col items-center justify-center bg-deep-navy px-4 py-10 text-soft-white antialiased"
>
	<div class="ambient-panel w-full max-w-sm rounded-[2rem] p-7 sm:p-8">
		<div class="mx-auto mb-5 h-20 w-20">
			<AvatarMoonStatic />
		</div>
		<h1 class="font-display text-center text-2xl font-bold">Welcome back</h1>

		{#if data.hasOwner}
			<form onsubmit={submit} class="mt-6 space-y-4">
				<label class="block text-xs font-semibold text-pale-silver">
					Name
					<input
						bind:value={username}
						name="username"
						autocomplete="username"
						autocapitalize="none"
						spellcheck="false"
						required
						maxlength="100"
						class="mt-1.5 min-h-11 w-full rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white focus:border-violet-glow/60 focus:outline-none"
					/>
				</label>
				<label class="block text-xs font-semibold text-pale-silver">
					Password
					<input
						bind:value={password}
						type="password"
						name="password"
						autocomplete="current-password"
						required
						maxlength="1000"
						class="mt-1.5 min-h-11 w-full rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white focus:border-violet-glow/60 focus:outline-none"
					/>
				</label>
				{#if error}
					<p role="alert" class="text-sm text-soft-red">{error}</p>
				{/if}
				<button
					type="submit"
					disabled={isSigningIn}
					class="primary-action min-h-11 w-full cursor-pointer rounded-xl px-4 text-sm font-semibold transition-all duration-300 disabled:cursor-default disabled:opacity-60"
					>{isSigningIn ? 'Signing in…' : 'Sign in'}</button
				>
			</form>
			<p class="mt-5 text-center text-xs text-slate-gray">
				Lost your password? The owner of this MOONDAY can give you a new one.
			</p>
		{:else}
			<p class="mt-4 text-center text-sm text-pale-silver">
				This MOONDAY asks people to sign in, but nobody has a password yet.
			</p>
			<p class="mt-3 text-center text-sm text-slate-gray">
				On the machine it runs on, use this command and choose one. Then reload this page.
			</p>
			<code
				class="mt-4 block rounded-xl border border-slate-gray/15 bg-deep-navy/60 px-3 py-2 text-center text-xs text-cyan-glow"
				>bun run account password</code
			>
		{/if}
	</div>
</main>
