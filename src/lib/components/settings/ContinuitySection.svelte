<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { onMount } from 'svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let notificationsAvailable = $state(false);
	let reminderBlocked = $state(false);

	async function toggleReminders() {
		if (settingsStore.checkInRemindersEnabled) {
			settingsStore.setCheckInRemindersEnabled(false);
			reminderBlocked = false;
			return;
		}
		if (typeof Notification === 'undefined') return;
		let result: NotificationPermission;
		try {
			result = await Notification.requestPermission();
		} catch {
			result = 'denied';
		}
		if (result === 'granted') {
			reminderBlocked = false;
			settingsStore.setCheckInRemindersEnabled(true);
		} else {
			reminderBlocked = true;
			settingsStore.setCheckInRemindersEnabled(false);
		}
	}

	onMount(() => {
		notificationsAvailable = typeof Notification !== 'undefined';
		// Allowed once, and taken back in the browser since.
		reminderBlocked =
			notificationsAvailable &&
			settingsStore.checkInRemindersEnabled &&
			Notification.permission !== 'granted';
	});
</script>

<SettingsSection
	bind:open
	title={settingsTexts.settings.continuityTitle}
	titleClass="text-pale-silver"
	bodyClass="pt-4 space-y-4"
>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.continuityIntro}
	</p>
	<div
		class="flex items-center justify-between rounded-xl border border-slate-gray/10 bg-deep-navy/35 p-3"
	>
		<div>
			<p class="text-xs font-semibold text-pale-silver">{settingsTexts.settings.dailyCheckIns}</p>
			<p class="text-xs text-slate-gray">{settingsTexts.settings.dailyCheckInsNote}</p>
		</div>
		<button
			onclick={() => settingsStore.toggleProactiveCheckIns()}
			aria-label={settingsTexts.settings.toggleDailyCheckIns}
			aria-pressed={settingsStore.proactiveCheckInsEnabled}
			class="relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors after:absolute after:-inset-3 {settingsStore.proactiveCheckInsEnabled
				? 'bg-violet-glow'
				: 'bg-slate-gray/30'}"
		>
			<div
				class="h-4 w-4 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform"
				class:translate-x-4={settingsStore.proactiveCheckInsEnabled}
			></div>
		</button>
	</div>
	<!-- Without the check-ins there is nothing to remind of. -->
	{#if notificationsAvailable && settingsStore.proactiveCheckInsEnabled}
		<div
			class="flex items-center justify-between rounded-xl border border-slate-gray/10 bg-deep-navy/35 p-3"
		>
			<div>
				<p class="text-xs font-semibold text-pale-silver">{settingsTexts.settings.reminders}</p>
				<p class="text-xs text-slate-gray">
					{reminderBlocked
						? settingsTexts.settings.remindersBlocked
						: settingsTexts.settings.remindersNote}
				</p>
			</div>
			<button
				onclick={toggleReminders}
				aria-label={settingsTexts.settings.toggleReminders}
				aria-pressed={settingsStore.checkInRemindersEnabled}
				class="relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors after:absolute after:-inset-3 {settingsStore.checkInRemindersEnabled
					? 'bg-violet-glow'
					: 'bg-slate-gray/30'}"
			>
				<div
					class="h-4 w-4 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform"
					class:translate-x-4={settingsStore.checkInRemindersEnabled}
				></div>
			</button>
		</div>
	{/if}
	{#if settingsStore.proactiveCheckInsEnabled}
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="text-xs text-slate-gray">
				{settingsTexts.settings.frequency}
				<select
					value={settingsStore.proactiveCheckInFrequency}
					onchange={(event) =>
						settingsStore.setProactiveCheckInFrequency(
							(event.currentTarget as HTMLSelectElement).value as 'daily' | 'weekdays'
						)}
					class="select-dark mt-1.5 w-full text-sm"
				>
					<option value="daily">{settingsTexts.settings.everyDay}</option><option value="weekdays">
						{settingsTexts.settings.weekdaysOnly}
					</option>
				</select>
			</label>
			<label class="text-xs text-slate-gray">
				{settingsTexts.settings.preferredTime}
				<select
					value={settingsStore.proactiveCheckInTime}
					onchange={(event) =>
						settingsStore.setProactiveCheckInTime(
							(event.currentTarget as HTMLSelectElement).value as
								'morning' | 'afternoon' | 'evening'
						)}
					class="select-dark mt-1.5 w-full text-sm"
				>
					<option value="morning">{settingsTexts.settings.morning}</option><option
						value="afternoon"
					>
						{settingsTexts.settings.afternoon}
					</option><option value="evening">{settingsTexts.settings.evening}</option>
				</select>
			</label>
		</div>
	{/if}
</SettingsSection>
