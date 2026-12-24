<script lang="ts">
	import { listOf } from '$lib/settings/privacy';
	import type { ExternalServices } from '$lib/types/privacy';

	let { services } = $props<{ services: ExternalServices }>();

	const ai = $derived(services.ai.length ? listOf(services.ai, 'or') : null);
	const flows = $derived([
		{
			what: 'When you send a message',
			to: ai ?? 'Nobody: no AI service is set up',
			detail:
				'Your message, up to the last 12 messages of that conversation with a short recap of what came before, your profile, and the approved memories that fit. Memories marked as sensitive are left out. The same service names the mood of a message, suggests memories and titles, and writes your reflections.'
		},
		{
			what: 'When you attach a photo, video or recording',
			to: ai ?? 'Nobody: no AI service is set up',
			detail: 'The file goes along with that one message.'
		},
		{
			what: 'When you dictate',
			to: services.transcription ?? 'Your browser’s own speech service',
			detail: services.transcription
				? 'The recording, to turn it into text. Where MOONDAY uses your browser’s speech recognition instead, the browser’s maker may process it.'
				: 'Depending on the browser, its maker may process the recording online.'
		},
		{
			what: 'When you search the web',
			to: services.webSearch.length
				? listOf(services.webSearch, 'or')
				: 'No search service is set up',
			detail:
				'Your search words. Pages that are read, and links you preview, see this server’s address.'
		}
	]);
</script>

<dl class="divide-y divide-slate-gray/10">
	{#each flows as flow (flow.what)}
		<div class="py-3 first:pt-0 last:pb-0">
			<dt class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<span class="text-sm font-semibold text-soft-white">{flow.what}</span>
				<span class="text-xs font-semibold text-cyan-glow">{flow.to}</span>
			</dt>
			<dd class="mt-1 text-xs text-slate-gray">{flow.detail}</dd>
		</div>
	{/each}
</dl>
<p class="text-xs text-slate-gray">
	These services have their own rules about what they keep. Recalling memories, reading replies
	aloud with Kokoro and working out your trends happen on this machine.
</p>
