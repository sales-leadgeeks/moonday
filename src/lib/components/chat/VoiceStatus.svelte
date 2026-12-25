<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { CircleAlert, Mic, Volume2 } from 'lucide-svelte';
	import { t } from '$lib/i18n';
	import { dictation, MAX_RECORDING_SECONDS } from '$lib/voice/dictation.svelte';
	import { speech } from '$lib/voice/speech.svelte';

	/**
	 * What the microphone and the voice are doing, and the way out of it. There is always a button that stops
	 * it, and nothing here is needed to write.
	 */
	let { onDiscard }: { onDiscard: () => void } = $props();

	const clock = $derived(
		`${Math.floor(dictation.seconds / 60)}:${String(dictation.seconds % 60).padStart(2, '0')}`
	);
	const secondsLeft = $derived(MAX_RECORDING_SECONDS - dictation.seconds);
	const isDictating = $derived(dictation.isListening || dictation.isTranscribing);
	const error = $derived(dictation.errorMessage ?? speech.errorMessage);
	const status = $derived(
		dictation.state === 'starting'
			? chatTexts.chat.startingMicrophone
			: dictation.state === 'listening'
				? secondsLeft <= 30
					? t.voice.soonFull
					: chatTexts.chat.listeningTapWhenDone
				: dictation.isTranscribing
					? chatTexts.chat.transcribing
					: speech.state === 'preparing'
						? chatTexts.chat.preparingVoice
						: speech.isSpeaking
							? speech.reader?.kind === 'browser'
								? t.voice.browserReads
								: t.voice.moondayReads
							: dictation.transcript
								? chatTexts.chat.transcriptReady
								: ''
	);
	const buttonClass =
		'min-h-11 shrink-0 cursor-pointer rounded-lg px-3 font-semibold text-pale-silver hover:bg-soft-white/6 hover:text-soft-white';
</script>

<!-- Always there, so that a screen reader notices when something is written into it. -->
<div role="status" class="sr-only">{status}</div>

{#if status}
	<div
		class="mb-2 flex min-h-11 items-center justify-between gap-2 rounded-2xl bg-deep-navy/35 py-0.5 pr-1 pl-3 text-xs"
	>
		<p
			class="flex min-w-0 items-center gap-2 {dictation.isListening
				? 'text-cyan-ink'
				: 'text-slate-gray'}"
		>
			{#if isDictating || dictation.transcript}
				<Mic size={14} class="shrink-0" aria-hidden="true" />
			{:else}
				<Volume2 size={14} class="shrink-0" aria-hidden="true" />
			{/if}
			<span aria-hidden="true">{status}</span>
			{#if dictation.state === 'listening'}
				<span class="tabular-nums" role="timer" aria-label={t.voice.recordedFor}>{clock}</span>
			{/if}
		</p>
		{#if isDictating}
			<button type="button" onclick={() => dictation.cancel()} class={buttonClass}>
				{t.common.cancel}
			</button>
		{:else if speech.isBusy}
			<button type="button" onclick={() => speech.stop()} class={buttonClass}>
				{t.voice.stopSpeaking}
			</button>
		{:else}
			<button type="button" onclick={onDiscard} class={buttonClass}>{t.common.discard}</button>
		{/if}
	</div>
{/if}

{#if error}
	<div
		role="alert"
		class="mb-2 flex flex-wrap items-center justify-between gap-x-2 rounded-2xl bg-soft-red/10 py-0.5 pr-1 pl-3 text-xs text-soft-white"
	>
		<p class="flex min-w-0 flex-1 basis-52 items-center gap-2 py-2">
			<CircleAlert size={14} class="shrink-0 text-soft-red" aria-hidden="true" />
			{error}
		</p>
		<div class="ml-auto flex">
			{#if dictation.canRetry}
				<button type="button" onclick={() => dictation.retry()} class={buttonClass}>
					{t.common.tryAgain}
				</button>
			{/if}
			<button
				type="button"
				onclick={() => {
					dictation.dismissError();
					speech.errorMessage = null;
				}}
				aria-label={dictation.canRetry ? undefined : chatTexts.chat.dismissVoiceError}
				class={buttonClass}
			>
				{dictation.canRetry ? t.common.discard : t.common.close}
			</button>
		</div>
	</div>
{/if}
