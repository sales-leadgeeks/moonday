<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { resolve } from '$app/paths';
	import { t } from '$lib/i18n';
	import { chatStore, type Conversation } from '$lib/stores/chat.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import AvatarMoon from '$lib/components/AvatarMoon.svelte';
	import Popover from '$lib/components/Popover.svelte';
	import {
		BookOpenText,
		History,
		MoreHorizontal,
		NotebookPen,
		PanelLeftClose,
		Settings2,
		Volume2,
		VolumeX,
		Wind
	} from 'lucide-svelte';

	let {
		activeConv,
		activeCompanionName,
		historyPanelOpen = $bindable(true),
		// Write-only here, like `breatheOpen`: the page shows the drawer.

		historyDrawerOpen = $bindable(false),
		drawerOpen = $bindable(false),
		// Write-only here: the page reads it to open BreatheWithMe.

		breatheOpen = $bindable(false),
		onSummary
	}: {
		activeConv: Conversation | null | undefined;
		activeCompanionName: string;
		historyPanelOpen?: boolean;
		historyDrawerOpen?: boolean;
		drawerOpen?: boolean;
		breatheOpen?: boolean;
		onSummary: () => void;
	} = $props();

	let moreOpen = $state(false);

	const menuItemClass =
		'flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-pale-silver hover:bg-soft-white/6 disabled:opacity-50';

	/** What MOONDAY does in another conversation is not said about this one. */
	const activity = $derived(chatStore.isAnsweringElsewhere ? 'idle' : uiStore.activity);
</script>

<header
	class="mb-2 grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-1 pb-2 select-none md:mb-3 md:pb-3 short:mb-0 short:gap-y-0 short:pb-0"
>
	<div
		class="row-span-2 h-11 w-11 shrink-0 md:h-14 md:w-14 short:row-span-1 short:h-[34px] short:w-[34px]"
	>
		<AvatarMoon detail="compact" />
	</div>
	<h1 class="min-w-0 truncate font-display text-base font-semibold text-soft-white md:text-lg">
		{activeConv?.title || chatTexts.chat.chattingWith(activeCompanionName)}
	</h1>
	<div class="flex shrink-0 items-center justify-end gap-1">
		<button
			type="button"
			onclick={() => (historyDrawerOpen = true)}
			class="icon-button h-11 w-11 text-slate-gray md:h-9 md:w-9 xl:hidden short:h-[36px] short:w-[36px]"
			title={chatTexts.chat.openHistory}
			aria-label={chatTexts.chat.openHistory}
			aria-haspopup="dialog"
		>
			<History size={18} aria-hidden="true" />
		</button>
		<button
			type="button"
			onclick={() => (historyPanelOpen = !historyPanelOpen)}
			class="hidden h-9 w-9 items-center justify-center rounded-xl text-slate-gray hover:bg-soft-white/6 xl:inline-flex"
			title={historyPanelOpen ? chatTexts.chat.collapseHistory : chatTexts.chat.openHistory}
			aria-label={historyPanelOpen ? chatTexts.chat.collapseHistory : chatTexts.chat.openHistory}
			aria-expanded={historyPanelOpen}
		>
			{#if historyPanelOpen}
				<PanelLeftClose size={18} aria-hidden="true" />
			{:else}
				<History size={18} aria-hidden="true" />
			{/if}
		</button>
		<button
			type="button"
			onclick={onSummary}
			disabled={!activeConv ||
				chatStore.isThinkingHere ||
				chatStore.isStreamingHere ||
				chatStore.isRecapping}
			class="hidden h-9 items-center gap-1.5 rounded-xl border border-border-subtle px-3 text-xs font-semibold text-pale-silver hover:bg-soft-white/5 disabled:opacity-50 md:flex"
			title={chatTexts.chat.createSummary}
		>
			<BookOpenText size={16} aria-hidden="true" />
			<span>{chatStore.isRecapping ? chatTexts.chat.readingBack : chatTexts.chat.summary}</span>
		</button>
		{#if activeConv}
			<a
				href={resolve(`/journal/write?conversation=${activeConv.id}`)}
				class="icon-button hidden h-11 w-11 text-slate-gray md:inline-flex md:h-9 md:w-9"
				title={chatTexts.chat.writeAboutConversation}
				aria-label={chatTexts.chat.writeAboutConversation}
			>
				<NotebookPen size={18} aria-hidden="true" />
			</a>
		{/if}
		<button
			type="button"
			onclick={() => settingsStore.toggleVoiceOutput()}
			class="icon-button hidden h-11 w-11 md:inline-flex md:h-9 md:w-9 {settingsStore.voiceOutputEnabled
				? 'text-cyan-ink'
				: 'text-slate-gray'}"
			title={settingsStore.voiceOutputEnabled
				? chatTexts.chat.muteMoonday
				: chatTexts.chat.enableVoice}
			aria-label={settingsStore.voiceOutputEnabled
				? chatTexts.chat.muteMoonday
				: chatTexts.chat.enableVoice}
			aria-pressed={settingsStore.voiceOutputEnabled}
		>
			{#if settingsStore.voiceOutputEnabled}
				<Volume2 size={18} aria-hidden="true" />
			{:else}
				<VolumeX size={18} aria-hidden="true" />
			{/if}
		</button>
		<button
			type="button"
			onclick={() => (breatheOpen = true)}
			class="icon-button hidden h-11 w-11 text-slate-gray md:inline-flex md:h-9 md:w-9"
			title={t.breathing.breatheWithMe}
			aria-label={t.breathing.breatheWithMe}
			aria-haspopup="dialog"
		>
			<Wind size={18} aria-hidden="true" />
		</button>
		<button
			type="button"
			onclick={() => (drawerOpen = !drawerOpen)}
			class="icon-button hidden h-11 w-11 text-slate-gray md:inline-flex md:h-9 md:w-9"
			title={chatTexts.chat.openCompanionContext}
			aria-label={chatTexts.chat.openCompanionContext}
			aria-haspopup="dialog"
		>
			<Settings2 size={18} aria-hidden="true" />
		</button>
		<div class="md:hidden">
			<Popover bind:open={moreOpen} placement="bottom-end" side="bottom">
				{#snippet trigger(props)}
					<button
						type="button"
						{...props}
						class="icon-button h-11 w-11 text-slate-gray short:h-[36px] short:w-[36px]"
						title={chatTexts.chat.moreChatActions}
						aria-label={chatTexts.chat.moreChatActions}
					>
						<MoreHorizontal size={18} aria-hidden="true" />
					</button>
				{/snippet}
				<div
					role="menu"
					aria-label={chatTexts.chat.moreChatActions}
					class="ambient-panel w-56 rounded-2xl p-1.5 shadow-2xl"
				>
					<button
						type="button"
						role="menuitem"
						class={menuItemClass}
						disabled={!activeConv ||
							chatStore.isThinkingHere ||
							chatStore.isStreamingHere ||
							chatStore.isRecapping}
						onclick={() => {
							moreOpen = false;
							onSummary();
						}}
					>
						<BookOpenText size={16} aria-hidden="true" />
						<span>
							{chatStore.isRecapping ? chatTexts.chat.readingBack : chatTexts.chat.summary}
						</span>
					</button>
					{#if activeConv}
						<a
							role="menuitem"
							href={resolve(`/journal/write?conversation=${activeConv.id}`)}
							class={menuItemClass}
						>
							<NotebookPen size={16} aria-hidden="true" />
							<span>{chatTexts.chat.writeAboutConversation}</span>
						</a>
					{/if}
					<button
						type="button"
						role="menuitem"
						class={menuItemClass}
						onclick={() => {
							moreOpen = false;
							settingsStore.toggleVoiceOutput();
						}}
					>
						{#if settingsStore.voiceOutputEnabled}
							<VolumeX size={16} aria-hidden="true" />
							<span>{chatTexts.chat.muteVoice}</span>
						{:else}
							<Volume2 size={16} aria-hidden="true" />
							<span>{chatTexts.chat.unmuteVoice}</span>
						{/if}
					</button>
					<button
						type="button"
						role="menuitem"
						class={menuItemClass}
						onclick={() => {
							moreOpen = false;
							breatheOpen = true;
						}}
					>
						<Wind size={16} aria-hidden="true" />
						<span>{t.breathing.breatheWithMe}</span>
					</button>
					<button
						type="button"
						role="menuitem"
						class={menuItemClass}
						onclick={() => {
							moreOpen = false;
							drawerOpen = true;
						}}
					>
						<Settings2 size={16} aria-hidden="true" />
						<span>{chatTexts.chat.companionContext}</span>
					</button>
				</div>
			</Popover>
		</div>
	</div>

	<p class="flex min-w-0 items-center gap-2 text-xs text-slate-gray short:hidden">
		<span
			class="h-1.5 w-1.5 shrink-0 rounded-full bg-moon-amber shadow-[0_0_9px_var(--color-moon-amber)]"
			aria-hidden="true"
		></span>
		<!-- The name ellipsizes first so the activity label always stays visible. -->
		<span class="flex min-w-0 {activity === 'speaking' ? 'text-moon-amber' : ''}">
			<span class="truncate">{activeCompanionName}</span>
			<span class="shrink-0 whitespace-pre">{` · ${t.moon[activity]}`}</span>
		</span>
	</p>
	<div class="hidden justify-self-end md:block short:hidden">
		<label class="sr-only" for="response-language">{chatTexts.chat.responseLanguage}</label>
		<select
			id="response-language"
			value={settingsStore.responseLanguage}
			onchange={(event) =>
				settingsStore.setResponseLanguage(
					(event.currentTarget as HTMLSelectElement).value as 'auto' | 'en' | 'id'
				)}
			class="select-dark min-h-11 py-1 text-xs md:min-h-9"
			title={chatTexts.chat.responseLanguage}
		>
			<option value="auto">{chatTexts.chat.autoLanguage}</option>
			<option value="en">{t.common.english}</option>
			<option value="id">{t.common.indonesian}</option>
		</select>
	</div>
</header>
