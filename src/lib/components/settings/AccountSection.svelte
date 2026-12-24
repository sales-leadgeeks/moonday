<script lang="ts">
	import { apiSend, describeError } from '$lib/api/client';
	import { signOut } from '$lib/auth/session';
	import PasswordField from '$lib/components/PasswordField.svelte';
	import { MIN_PASSWORD_LENGTH } from '$lib/types/account';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false), username } = $props<{ open?: boolean; username: string }>();

	let current = $state('');
	let next = $state('');
	let busy = $state<'password' | 'leaving' | null>(null);
	let status = $state<{ text: string; failed: boolean } | null>(null);

	async function changePassword(event: SubmitEvent) {
		event.preventDefault();
		if (busy) return;
		if (next.length < MIN_PASSWORD_LENGTH) {
			status = { text: `Use at least ${MIN_PASSWORD_LENGTH} characters.`, failed: true };
			return;
		}
		busy = 'password';
		status = null;
		try {
			await apiSend('/api/account/password', { method: 'PUT', body: { current, next } });
			current = '';
			next = '';
			status = { text: 'Password changed. Every other browser is signed out.', failed: false };
		} catch (error) {
			status = { text: describeError(error, 'Your password was not changed.'), failed: true };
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
		} catch (error) {
			status = { text: describeError(error, 'You are still signed in.'), failed: true };
			busy = null;
		}
	}
</script>

<SettingsSection bind:open title="Your account">
	<p class="text-xs text-slate-gray">
		Signed in as <span class="font-semibold text-pale-silver">{username}</span>.
	</p>
	<form onsubmit={changePassword} class="space-y-3">
		<PasswordField
			bind:value={current}
			label="Current password"
			autocomplete="current-password"
			disabled={busy !== null}
		/>
		<PasswordField
			bind:value={next}
			label="New password"
			hint="At least {MIN_PASSWORD_LENGTH} characters. A few unrelated words work well."
			autocomplete="new-password"
			disabled={busy !== null}
		/>
		<button
			type="submit"
			disabled={busy !== null || !current || !next}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
			>{busy === 'password' ? 'Changing…' : 'Change password'}</button
		>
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
		{#each [{ label: 'Sign out', everywhere: false }, { label: 'Sign out in every browser', everywhere: true }] as choice (choice.label)}
			<button
				type="button"
				disabled={busy !== null}
				onclick={() => leave(choice.everywhere)}
				class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
				>{choice.label}</button
			>
		{/each}
	</div>
</SettingsSection>
