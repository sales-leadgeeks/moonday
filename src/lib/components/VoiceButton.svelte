<script lang="ts">
	import { t } from '$lib/i18n';
	import { voiceStore } from '$lib/stores/voice.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { onMount } from 'svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import { Mic, Square } from 'lucide-svelte';

	let { onTranscript } = $props<{
		onTranscript?: (text: string) => void;
	}>();

	const isAvailable = $derived(voiceStore.isSupported && settingsStore.offer.dictation);
	let unsupportedDialogOpen = $state(false);

	// Set up the voice store listener callback hooks when initialized
	$effect(() => {
		if (onTranscript) {
			voiceStore.onTranscriptChange = onTranscript;
		}
		return () => {
			voiceStore.onTranscriptChange = null;
		};
	});

	onMount(() => {
		voiceStore.initialize();
	});

	function handleVoiceClick() {
		if (voiceStore.isTranscribing) return;
		if (!voiceStore.isSupported) {
			unsupportedDialogOpen = true;
			return;
		}

		if (voiceStore.isListening) {
			voiceStore.stopListening();
		} else {
			voiceStore.startListening();
		}
	}
</script>

{#if settingsStore.voiceInputEnabled}
	<button
		type="button"
		onclick={handleVoiceClick}
		disabled={!isAvailable || voiceStore.isTranscribing}
		class="relative flex items-center justify-center h-11 w-11 md:h-10 md:w-10 rounded-full transition-all duration-300 {!isAvailable
			? 'bg-soft-dark-blue/50 text-slate-gray/40 cursor-not-allowed opacity-50'
			: voiceStore.isListening
				? 'bg-cyan-glow text-deep-navy shadow-cyan-glow cursor-pointer'
				: 'bg-soft-dark-blue text-slate-gray hover:bg-slate-gray/10 hover:text-pale-silver cursor-pointer'}"
		title={!voiceStore.isSupported
			? t.chat.noMicrophone
			: !settingsStore.offer.dictation
				? settingsStore.offer.localOnly
					? t.chat.noDictationLocal
					: t.chat.noDictation
				: voiceStore.isTranscribing
					? t.chat.transcribing
					: voiceStore.isListening
						? t.chat.listeningTapToStop
						: t.chat.startDictationTitle}
		aria-label={voiceStore.isListening ? t.chat.stopDictation : t.chat.startDictation}
	>
		<!-- Pulsing background shadow -->
		{#if voiceStore.isListening}
			<span class="absolute inset-0 rounded-full bg-cyan-glow/30 animate-ping"></span>
		{/if}

		{#if voiceStore.isListening}
			<Square size={17} fill="currentColor" aria-hidden="true" />
		{:else}
			<Mic size={20} aria-hidden="true" />
		{/if}
	</button>
{/if}

<Dialog
	bind:open={unsupportedDialogOpen}
	title={t.chat.voiceUnsupported}
	description={t.chat.voiceUnsupportedDetail}
	variant="default"
	confirmLabel={t.common.gotIt}
/>

<style>
	.shadow-cyan-glow {
		box-shadow: 0 0 15px color-mix(in srgb, var(--color-glow-cyan) 60%, transparent);
	}
</style>
