<script lang="ts">
	import { t } from '$lib/i18n';
	import { loginTexts } from '$lib/i18n/login-page';
	import LanguageSelect from '$lib/components/LanguageSelect.svelte';
	import { describeError } from '$lib/api/client';
	import { onMount, untrack } from 'svelte';
	import { changePassword, finishSigningOut, signIn } from '$lib/auth/session';
	import AvatarMoonStatic from '$lib/components/AvatarMoonStatic.svelte';
	import SupportDetails from '$lib/components/SupportDetails.svelte';
	import PasswordField from '$lib/components/PasswordField.svelte';
	import { followOtherTabs } from '$lib/tabs';
	import { MIN_PASSWORD_LENGTH } from '$lib/types/account';

	let { data } = $props();
	onMount(followOtherTabs);
	onMount(finishSigningOut);

	let username = $state('');
	let password = $state('');
	let newPassword = $state('');
	let isWorking = $state(false);
	let isReady = $state(false);
	onMount(() => (isReady = true));
	let error = $state<string | null>(null);
	/** The owner chose the password; nothing else opens until the person has one of their own. */
	let mustChoose = $state(untrack(() => data.mustChangePassword));

	/** Runs one step; on failure the reason is shown and the form stays. */
	async function step(event: SubmitEvent, work: () => Promise<void>) {
		event.preventDefault();
		if (isWorking) return;
		isWorking = true;
		error = null;
		try {
			await work();
		} catch (reason) {
			error = describeError(reason, loginTexts.login.unreachable);
			if (!mustChoose) password = '';
		} finally {
			isWorking = false;
		}
	}

	// A full load, so nothing from before signing in stays in memory.
	const goOn = () => window.location.assign(data.next);

	const submit = (event: SubmitEvent) =>
		step(event, async () => {
			const { mustChangePassword } = await signIn(username, password);
			if (mustChangePassword) mustChoose = true;
			else goOn();
		});

	const choose = (event: SubmitEvent) =>
		step(event, async () => {
			if (newPassword.length < MIN_PASSWORD_LENGTH) {
				error = t.common.useAtLeast(MIN_PASSWORD_LENGTH);
				return;
			}
			await changePassword(password, newPassword);
			goOn();
		});
</script>

<svelte:head>
	<title>{loginTexts.login.pageTitle}</title>
</svelte:head>

<main
	class="flex min-h-dvh flex-col items-center justify-center bg-deep-navy px-4 py-10 text-soft-white antialiased"
>
	<div class="ambient-panel w-full max-w-sm rounded-[2rem] p-7 sm:p-8">
		<div class="mx-auto mb-5 h-20 w-20">
			<AvatarMoonStatic />
		</div>
		<h1 class="text-center font-display text-2xl font-bold">
			{mustChoose ? loginTexts.login.oneMoreStep : loginTexts.login.welcomeBack}
		</h1>

		{#if mustChoose}
			<p class="mt-3 text-center text-sm text-pale-silver">
				{loginTexts.login.chooseYourOwn}
			</p>
			<!-- The form that had the focus is gone. -->
			<form
				method="post"
				onsubmit={choose}
				{@attach (form) => {
					// Until then the fields take nothing.
					if (!isWorking) form.querySelectorAll('input')[1]?.focus();
				}}
				class="mt-6 space-y-4"
			>
				<PasswordField
					bind:value={password}
					label={loginTexts.login.givenPassword}
					autocomplete="current-password"
					disabled={isWorking}
				/>
				<PasswordField
					bind:value={newPassword}
					label={loginTexts.login.ownPassword}
					hint={t.common.passwordHint(MIN_PASSWORD_LENGTH)}
					autocomplete="new-password"
					disabled={isWorking}
				/>
				{#if error}
					<p role="alert" class="text-sm text-soft-red">{error}</p>
				{/if}
				<button
					type="submit"
					disabled={isWorking || !password || !newPassword}
					class="primary-action min-h-11 w-full cursor-pointer rounded-xl px-4 text-sm font-semibold transition-all duration-300 disabled:cursor-default disabled:opacity-60"
				>
					{isWorking ? t.common.saving : loginTexts.login.saveAndContinue}
				</button>
			</form>
		{:else if data.hasOwner}
			<!-- Before the page is ready, the browser would put the password in the address. -->
			<form method="post" onsubmit={submit} class="mt-6 space-y-4">
				<label class="block text-xs font-semibold text-pale-silver">
					{t.common.name}
					<input
						bind:value={username}
						name="username"
						autocomplete="username"
						autocapitalize="none"
						spellcheck="false"
						required
						maxlength="100"
						class="mt-1.5 min-h-11 w-full rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white"
					/>
				</label>
				<label class="block text-xs font-semibold text-pale-silver">
					{loginTexts.login.password}
					<input
						bind:value={password}
						type="password"
						name="password"
						autocomplete="current-password"
						required
						maxlength="1000"
						class="mt-1.5 min-h-11 w-full rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white"
					/>
				</label>
				{#if error}
					<p role="alert" class="text-sm text-soft-red">{error}</p>
				{/if}
				<button
					type="submit"
					disabled={isWorking || !isReady}
					class="primary-action min-h-11 w-full cursor-pointer rounded-xl px-4 text-sm font-semibold transition-all duration-300 disabled:cursor-default disabled:opacity-60"
				>
					{isWorking ? loginTexts.login.signingIn : loginTexts.login.signIn}
				</button>
			</form>
			<p class="mt-5 text-center text-xs text-slate-gray">
				{loginTexts.login.lostPassword}
			</p>
		{:else}
			<p class="mt-4 text-center text-sm text-pale-silver">
				{loginTexts.login.nobodyHasPassword}
			</p>
			<p class="mt-3 text-center text-sm text-slate-gray">
				{loginTexts.login.useThisCommand}
			</p>
			<code
				class="mt-4 block rounded-xl border border-slate-gray/15 bg-deep-navy/60 px-3 py-2 text-center text-xs text-cyan-ink"
			>
				bun run account password
			</code>
		{/if}
	</div>
	<SupportDetails />
	<label class="mx-auto mt-6 block w-full max-w-sm text-xs text-slate-gray" for="login-language">
		{t.common.language}
		<LanguageSelect id="login-language" />
	</label>
</main>
