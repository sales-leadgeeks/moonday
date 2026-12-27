<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { connection } from '$lib/connection.svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { LOCAL_PROVIDER, type ProviderName } from '$lib/config/provider-defaults';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SupportLink from '$lib/components/SupportLink.svelte';
	import { catchFocus } from '$lib/focus';
	import { X } from 'lucide-svelte';

	let {
		onRetry,
		onSwitchProvider,
		onRetryWithoutWebSearch
	}: {
		onRetry: () => void;
		onSwitchProvider: (provider: ProviderName) => void;
		onRetryWithoutWebSearch: () => void;
	} = $props();

	/**
	 * The banner at the top says it already, and the message has its own ways on. Said three times, it would leave a phone no
	 * room for the message it is about.
	 */
	const isSaidAbove = $derived(
		chatStore.errorSource === 'connection' &&
			connection.isLost &&
			chatStore.activeMessages.some(({ unsent }) => unsent)
	);

	const wayOnClass =
		'min-h-11 cursor-pointer font-semibold underline underline-offset-4 hover:text-soft-white md:min-h-8';

	/** Somebody else to ask. Never offered in passing when the user's words were to stay with a local model. */
	const other = $derived.by(() => {
		const { answering, offer } = settingsStore;
		if (answering?.name === LOCAL_PROVIDER) return undefined;
		const place = offer.providers.findIndex(({ name }) => name === answering?.name);
		const next = offer.providers[(place + 1) % offer.providers.length];
		return next?.name === answering?.name ? undefined : next;
	});
</script>

{#if chatStore.error && isSaidAbove}
	<p role="alert" class="sr-only">{chatStore.error}</p>
{:else if chatStore.error}
	<div
		role="alert"
		class="mb-3 flex max-h-[40dvh] min-h-16 items-start justify-between gap-3 overflow-y-auto rounded-xl border border-soft-red/20 bg-soft-red/10 px-3 py-2.5 text-xs text-soft-red short:mb-1 short:py-1"
	>
		<div class="min-w-0">
			<span>{chatStore.error}</span>
			{#if chatStore.errorSource !== 'action'}
				<div class="mt-1 flex flex-wrap gap-x-4">
					<button
						type="button"
						onclick={() => {
							onRetry();
							void catchFocus('#chat-thread');
						}}
						class={wayOnClass}
					>
						{t.common.retry}
					</button>
					{#if chatStore.errorSource === 'reply'}
						{#if other}
							<button type="button" onclick={() => onSwitchProvider(other.name)} class={wayOnClass}>
								{chatTexts.chat.tryInstead(other.label)}
							</button>
						{/if}
						{#if chatStore.isWebSearchEnabled}
							<button type="button" onclick={onRetryWithoutWebSearch} class={wayOnClass}>
								{chatTexts.chat.withoutResearch}
							</button>
						{/if}
					{/if}
				</div>
				<!-- Nobody has read the message, so nobody can have noticed that it is urgent. -->
				<p class="mt-2 text-pale-silver">
					{chatTexts.chat.ifItCannotWait}
					<SupportLink class="hover:text-soft-white" />
				</p>
			{/if}
		</div>
		<button
			type="button"
			onclick={() => {
				chatStore.error = null;
				void catchFocus('#chat-thread');
			}}
			aria-label={chatTexts.chat.dismissChatError}
			class="icon-button shrink-0 text-soft-red hover:text-soft-white"
		>
			<X size={16} aria-hidden="true" />
		</button>
	</div>
{/if}

{#if chatStore.artifacts}
	<section
		aria-labelledby="conversation-recap"
		class="relative mb-3 max-h-[40dvh] shrink-0 overflow-y-auto rounded-xl border border-cyan-glow/20 bg-cyan-glow/5 p-3 pr-12 text-xs text-slate-gray"
	>
		<h2 id="conversation-recap" class="font-semibold text-pale-silver">
			{chatTexts.chat.recapTitle}
		</h2>
		<button
			type="button"
			onclick={() => {
				chatStore.artifacts = null;
				void catchFocus('#chat-thread');
			}}
			aria-label={chatTexts.chat.closeRecap}
			class="icon-button absolute top-1 right-1 text-slate-gray hover:text-soft-white"
		>
			<X size={16} aria-hidden="true" />
		</button>
		<p class="mt-1 leading-relaxed">{chatStore.artifacts.summary}</p>
		{#if chatStore.artifacts.actionItems.length > 0}
			<p class="mt-3 font-semibold text-pale-silver">{chatTexts.chat.possibleNextSteps}</p>
			<ul class="mt-1 list-disc space-y-1 pl-4">
				{#each chatStore.artifacts.actionItems as item (item)}<li>{item}</li>{/each}
			</ul>
		{/if}
	</section>
{/if}
