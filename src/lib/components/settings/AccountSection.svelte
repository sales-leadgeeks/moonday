<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { t } from '$lib/i18n';
	import { describeError } from '$lib/api/client';
	import { changePassword as savePassword, signOut } from '$lib/auth/session';
	import PasswordField from '$lib/components/PasswordField.svelte';
	import { MIN_PASSWORD_LENGTH } from '$lib/types/account';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false), username }: { open?: boolean; username: string } = $props();

	let current = $state('');
	let next = $state('');
	let busy = $state<'password' | 'leaving' | null>(null);
	let status = $state<{ text: string; failed: boolean } | null>(null);

	async function changePassword(event: SubmitEvent) {
		event.preventDefault();
		if (busy) return;
		if (next.length < MIN_PASSWORD_LENGTH) {
			status = { text: t.common.useAtLeast(MIN_PASSWORD_LENGTH), failed: true };
			return;
		}
		busy = 'password';
		status = null;
		try {
			await savePassword(current, next);
			current = '';
			next = '';
			status = { text: settingsTexts.settings.passwordChanged, failed: false };
		} catch (error) {
			status = {
				text: describeError(error, settingsTexts.settings.passwordNotChanged),
				failed: true
			};
		} finally {
			busy = null;
		}
	}

	async function leave(everywhere: boolean) {
		if (busy) return;
		busy = 'leaving';
		status = null;
		try {
			await signOut({ everywhere });
			// Or the person stays after all, because something is not saved yet.
			busy = null;
		} catch (error) {
			status = { text: describeError(error, t.common.stillSignedIn), failed: true };
			busy = null;
		}
	}
</script>

<SettingsSection bind:open title={settingsTexts.settings.yourAccount}>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.signedInAs}
		<span class="font-semibold text-pale-silver">{username}</span>.
	</p>
	<form onsubmit={changePassword} class="space-y-3">
		<PasswordField
			bind:value={current}
			label={settingsTexts.settings.currentPassword}
			autocomplete="current-password"
			disabled={busy !== null}
		/>
		<PasswordField
			bind:value={next}
			label={settingsTexts.settings.newPassword}
			hint={t.common.passwordHint(MIN_PASSWORD_LENGTH)}
			autocomplete="new-password"
			disabled={busy !== null}
		/>
		<button
			type="submit"
			disabled={busy !== null || !current || !next}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
		>
			{busy === 'password'
				? settingsTexts.settings.changing
				: settingsTexts.settings.changePassword}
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
	<div class="flex flex-wrap gap-3 border-t border-border-subtle pt-4">
		{#each [{ label: t.app.signOut, everywhere: false }, { label: settingsTexts.settings.signOutEverywhere, everywhere: true }] as choice (choice.label)}
			<button
				type="button"
				disabled={busy !== null}
				onclick={() => leave(choice.everywhere)}
				class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
			>
				{choice.label}
			</button>
		{/each}
	</div>
</SettingsSection>
