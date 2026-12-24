<script lang="ts">
	import { listOf } from '$lib/settings/privacy';
	import type { ExternalServices } from '$lib/types/privacy';

	let { services } = $props<{ services: ExternalServices }>();

	const NO_AI = 'Nobody: no AI service is set up';
	const NO_VISION = 'Nobody: no service that can look at them is set up';
	const named = (services: string[], nobody: string) =>
		services.length ? listOf(services, 'and') : nobody;

	const flows = $derived([
		{
			what: 'When you send a message',
			to: named(services.ai, NO_AI),
			detail:
				services.ai.length > 1
					? 'Your message, the recent part of that conversation with a recap of what came before, your profile, and the approved memories that fit. Memories marked as sensitive are left out. These services share the work: one writes the reply, another may name the mood of your message, suggest memories and titles, keep the recap of a long conversation, or step in when the first does not answer. To suggest a change to something it already knows, MOONDAY also sends up to eight memories close to your message.'
					: 'Your message, the recent part of that conversation with a recap of what came before, your profile, and the approved memories that fit. Memories marked as sensitive are left out. Your message is also used to name its mood, to suggest memories and a title, and to keep the recap of a long conversation. To suggest a change to something it already knows, MOONDAY also sends up to eight memories close to your message.'
		},
		{
			what: 'When a reflection is written',
			to: named(services.ai, NO_AI),
			detail:
				'For a day: its check-ins with your notes, and its messages. For a week: only numbers, such as your average mood per day and the feelings that came up most.'
		},
		{
			what: 'When you attach a photo',
			to: named(services.images, NO_VISION),
			detail: 'The photo, along with that one message.'
		},
		{
			what: 'When you attach a video',
			to: named(services.videos, NO_VISION),
			detail: 'The video, along with that one message.'
		},
		{
			what: 'When you dictate',
			to: services.transcription ?? 'Your browser’s own speech service',
			detail: services.transcription
				? 'The recording, to turn it into text. Where MOONDAY uses your browser’s speech recognition instead, the browser’s maker may process it.'
				: 'Depending on the browser, its maker may process the recording online.'
		},
		{
			what: 'When you turn on web research',
			to: named(services.webSearch, 'No search service is set up'),
			detail:
				'Search words. The AI service picks them from what you wrote, or searches the web itself. Pages that are read, and links you preview, see this server’s address.'
		},
		{
			what: 'When a reply is read aloud',
			to: 'Nobody in English, if Kokoro runs here',
			detail:
				'Otherwise, and in other languages, your browser speaks. Some browsers fetch their voices online and send the text for that.'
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
	These services have their own rules about what they keep. Recalling memories and working out your
	trends happen on this machine.
</p>
