<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { dictation } from '$lib/voice/dictation.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { onMount } from 'svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { Mic, Square } from 'lucide-svelte';

	let {
		onTranscript
	}: {
		onTranscript?: (text: string) => void;
	} = $props();

	const isAvailable = $derived(dictation.isSupported && settingsStore.canDictate);
	let whyNotOpen = $state(false);
	const whyNot = $derived(
		!dictation.isSupported
			? chatTexts.chat.voiceUnsupportedDetail
			: settingsStore.offer.localOnly
				? chatTexts.chat.noDictationLocal
				: settingsStore.offer.dictation
					? chatTexts.chat.noDictationWhileLocal
					: chatTexts.chat.noDictation
	);
	const label = $derived(
		dictation.isListening
			? chatTexts.chat.stopDictation
			: dictation.isTranscribing
				? chatTexts.chat.transcribing
				: chatTexts.chat.startDictation
	);

	$effect(() => {
		dictation.onTranscript = onTranscript ?? null;
		return () => {
			dictation.onTranscript = null;
			// Nobody is listened to on a page that is gone.
			dictation.cancel();
		};
	});

	onMount(() => dictation.initialize());

	function handleVoiceClick() {
		if (dictation.isTranscribing) return;
		if (!isAvailable) whyNotOpen = true;
		else if (dictation.isListening) dictation.finish();
		else void dictation.start();
	}
</script>

<UnsavedGuard
	dirty={dictation.isListening || dictation.isTranscribing || dictation.canRetry}
	note={chatTexts.chat.recordingUnsaved}
/>

{#if settingsStore.voiceInputEnabled}
	<!-- Not disabled: whoever wonders why it does nothing can ask it. -->
	<button
		type="button"
		onclick={handleVoiceClick}
		aria-disabled={!isAvailable || dictation.isTranscribing}
		class="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-all duration-300 md:h-10 md:w-10 short:h-[36px] short:w-[36px] {!isAvailable
			? 'bg-soft-dark-blue/50 text-slate-gray opacity-60'
			: dictation.isListening
				? 'bg-cyan-glow text-deep-navy shadow-cyan-glow'
				: 'bg-soft-dark-blue text-slate-gray hover:bg-slate-gray/10 hover:text-pale-silver'}"
		title={isAvailable ? label : whyNot}
		aria-label={label}
	>
		{#if dictation.isListening}
			<span class="absolute inset-0 animate-ping rounded-full bg-cyan-glow/30 motion-reduce:hidden"
			></span>
			<Square size={17} fill="currentColor" aria-hidden="true" />
		{:else}
			<Mic size={20} aria-hidden="true" />
		{/if}
	</button>
{/if}

<Dialog
	bind:open={whyNotOpen}
	title={chatTexts.chat.voiceUnsupported}
	description={whyNot}
	confirmLabel={t.common.gotIt}
/>

<style>
	.shadow-cyan-glow {
		box-shadow: 0 0 15px color-mix(in srgb, var(--color-glow-cyan) 60%, transparent);
	}
</style>
