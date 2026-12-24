<script lang="ts">
	import { describeError } from '$lib/api/client';
	import { downloadEncryptedBackup } from '$lib/settings/backup';
	import { MIN_PASSPHRASE_LENGTH } from '$lib/types/backup';
	import PasswordField from '$lib/components/PasswordField.svelte';

	let passphrase = $state('');
	let isWorking = $state(false);
	let status = $state<{ text: string; failed: boolean } | null>(null);

	async function download(event: SubmitEvent) {
		event.preventDefault();
		if (isWorking) return;
		if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
			status = {
				text: `Use at least ${MIN_PASSPHRASE_LENGTH} characters. A few unrelated words work well.`,
				failed: true
			};
			return;
		}
		isWorking = true;
		status = null;
		try {
			await downloadEncryptedBackup(passphrase);
			passphrase = '';
			status = { text: 'Your backup was downloaded.', failed: false };
		} catch (error) {
			status = {
				text: describeError(error, 'The backup could not be created. Is MOONDAY running?'),
				failed: true
			};
		} finally {
			isWorking = false;
		}
	}
</script>

<form onsubmit={download} class="space-y-3">
	<PasswordField
		bind:value={passphrase}
		label="Passphrase for an encrypted backup"
		hint="Keep it somewhere safe. Without it nobody can open the backup, MOONDAY included."
		autocomplete="new-password"
		disabled={isWorking}
	/>
	<button
		type="submit"
		disabled={isWorking}
		class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
		>{isWorking ? 'Encrypting…' : 'Download encrypted backup'}</button
	>
	<p
		role="status"
		class="text-xs {status ? '' : 'sr-only'} {status?.failed
			? 'text-soft-red'
			: 'text-pale-silver'}"
	>
		{status?.text ?? ''}
	</p>
</form>
