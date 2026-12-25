<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { t } from '$lib/i18n';
	import { onMount } from 'svelte';
	import { apiJson, apiSend, describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import PasswordField from '$lib/components/PasswordField.svelte';
	import { MIN_PASSWORD_LENGTH, type AccountSummary } from '$lib/types/account';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let accounts = $state.raw<AccountSummary[] | null>(null);
	let username = $state('');
	let password = $state('');
	let busy = $state(false);
	let status = $state<{ text: string; failed: boolean } | null>(null);
	let resetting = $state.raw<AccountSummary | null>(null);
	let resetPassword = $state('');
	let removing = $state.raw<AccountSummary | null>(null);
	let removeOpen = $state(false);

	/** Runs one change at a time and says how it went. */
	async function attempt(work: () => Promise<string>, failure: string) {
		if (busy) return;
		busy = true;
		status = null;
		try {
			status = { text: await work(), failed: false };
		} catch (error) {
			status = { text: describeError(error, failure), failed: true };
		} finally {
			busy = false;
		}
	}

	async function load() {
		({ accounts } = await apiJson<{ accounts: AccountSummary[] }>('/api/accounts'));
	}
	onMount(() => {
		load().catch((error) => {
			status = {
				text: describeError(error, settingsTexts.settings.accountsNotLoaded),
				failed: true
			};
		});
	});

	const isLongEnough = (value: string) => {
		if (value.length >= MIN_PASSWORD_LENGTH) return true;
		status = { text: t.common.useAtLeast(MIN_PASSWORD_LENGTH), failed: true };
		return false;
	};

	function add(event: SubmitEvent) {
		event.preventDefault();
		if (!isLongEnough(password)) return;
		void attempt(async () => {
			const name = username;
			({ accounts } = await apiJson<{ accounts: AccountSummary[] }>('/api/accounts', {
				method: 'POST',
				body: { username: name, password }
			}));
			username = '';
			password = '';
			return settingsTexts.settings.accountReady(name);
		}, settingsTexts.settings.accountNotCreated);
	}

	function reset(event: SubmitEvent) {
		event.preventDefault();
		const member = resetting;
		if (!member || !isLongEnough(resetPassword)) return;
		void attempt(async () => {
			await apiSend(`/api/accounts/${member.userId}`, {
				method: 'PATCH',
				body: { password: resetPassword }
			});
			resetting = null;
			resetPassword = '';
			return settingsTexts.settings.newPasswordReady(member.username);
		}, settingsTexts.settings.otherPasswordNotChanged);
	}

	function remove() {
		const member = removing;
		if (!member) return;
		void attempt(async () => {
			await apiSend(`/api/accounts/${member.userId}`, { method: 'DELETE' });
			await load();
			return settingsTexts.settings.wasRemoved(member.username);
		}, settingsTexts.settings.accountNotRemoved);
	}
</script>

<SettingsSection bind:open title={settingsTexts.settings.peopleTitle}>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.peopleIntro}
	</p>

	{#if accounts}
		<ul class="divide-y divide-slate-gray/10">
			{#each accounts as account (account.userId)}
				<li class="py-3 first:pt-0">
					<div class="flex flex-wrap items-center justify-between gap-3">
						<p class="min-w-0 text-sm font-semibold break-all text-soft-white">
							{account.username}
							{#if account.role === 'owner'}
								<span class="ml-1 text-xs font-medium text-cyan-ink">
									{settingsTexts.settings.youTheOwner}
								</span>
							{/if}
						</p>
						{#if account.role === 'member'}
							<div class="flex gap-2">
								<button
									type="button"
									disabled={busy}
									onclick={() => {
										resetting = resetting?.userId === account.userId ? null : account;
										resetPassword = '';
									}}
									aria-expanded={resetting?.userId === account.userId}
									aria-label={settingsTexts.settings.newPasswordFor(account.username)}
									class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-3 text-xs font-semibold text-pale-silver transition-colors hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
								>
									{settingsTexts.settings.newPassword}
								</button>
								<button
									type="button"
									disabled={busy}
									onclick={() => {
										removing = account;
										removeOpen = true;
									}}
									aria-label={settingsTexts.settings.removeSomeone(account.username)}
									class="min-h-11 cursor-pointer rounded-xl border border-soft-red/20 px-3 text-xs font-semibold text-soft-red transition-colors hover:bg-soft-red/10 disabled:cursor-default disabled:opacity-60 md:min-h-9"
								>
									{t.common.remove}
								</button>
							</div>
						{/if}
					</div>
					{#if resetting?.userId === account.userId}
						<form onsubmit={reset} class="mt-3 space-y-3">
							<PasswordField
								bind:value={resetPassword}
								label={settingsTexts.settings.newPasswordFor(account.username)}
								hint={settingsTexts.settings.newPasswordHint}
								autocomplete="new-password"
								disabled={busy}
							/>
							<button
								type="submit"
								disabled={busy || !resetPassword}
								class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
							>
								{settingsTexts.settings.setPassword}
							</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	<form onsubmit={add} class="space-y-3 border-t border-border-subtle pt-4">
		<h3 class="text-xs font-bold text-soft-white">{settingsTexts.settings.addSomeone}</h3>
		<label class="block text-xs font-semibold text-pale-silver">
			{t.common.name}
			<input
				bind:value={username}
				autocomplete="off"
				autocapitalize="none"
				spellcheck="false"
				maxlength="32"
				disabled={busy}
				aria-describedby="people-name-hint"
				class="mt-1.5 min-h-11 w-full rounded-xl border border-slate-gray/20 bg-deep-navy/50 px-3 text-sm text-soft-white"
			/>
		</label>
		<p id="people-name-hint" class="text-xs text-slate-gray">
			{settingsTexts.settings.usernameHint}
		</p>
		<PasswordField
			bind:value={password}
			label={settingsTexts.settings.firstPassword}
			hint={settingsTexts.settings.firstPasswordHint}
			autocomplete="new-password"
			disabled={busy}
		/>
		<button
			type="submit"
			disabled={busy || !username || !password}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
		>
			{settingsTexts.settings.addAccount}
		</button>
	</form>
	<p
		role="status"
		class="text-xs {status ? '' : 'sr-only'} {status?.failed
			? 'text-soft-red'
			: 'text-pale-silver'}"
	>
		{status?.text ?? ''}
	</p>
</SettingsSection>

<Dialog
	bind:open={removeOpen}
	title={settingsTexts.settings.removeTitle(removing?.username ?? '')}
	description={settingsTexts.settings.removeDescription}
	variant="destructive"
	confirmLabel={settingsTexts.settings.removeConfirm}
	onconfirm={remove}
/>
