<script lang="ts">
	import { listOf } from '$lib/settings/privacy';
	import type { ExternalServices } from '$lib/types/privacy';

	let { services } = $props<{ services: ExternalServices }>();

	const NO_AI = 'Nobody: no AI service is set up';
	const NO_VISION = 'Nobody: no service that can look at them is set up';
	const named = (services: string[], nobody: string) =>
		services.length ? listOf(services, 'and') : nobody;

	/** What becomes of the words of a message, by how many services may see them. */
	const sharing = $derived(
		services.localOnly || services.ai.length === 1
			? 'Your message is also used to name its mood, to suggest memories and a title, and to keep the recap of a long conversation.'
			: services.staysWith
				? `These jobs stay with ${services.staysWith} on your own machine: naming the mood of your message, suggesting memories and titles, and the recap of a long conversation. Another service sees a message only when you choose it to answer.`
				: 'These services share the work: one writes the reply, another may name the mood of your message, suggest memories and titles, keep the recap of a long conversation, or step in when the first does not answer.'
	);
	const flows = $derived([
		{
			what: 'When you send a message',
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: `Your message, the recent part of that conversation with a recap of what came before, your profile, and the approved memories that fit. Memories marked as sensitive are left out. ${sharing} To suggest a change to something it already knows, MOONDAY also sends up to eight memories close to your message.`
		},
		{
			what: 'When a reflection is written',
			to: services.staysWith ?? named(services.ai, NO_AI),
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
			to: services.transcription ?? 'Nobody: dictation is not set up',
			detail: services.transcription
				? 'The recording, to turn it into text.'
				: 'MOONDAY does not record anything.'
		},
		{
			what: 'When you turn on web research',
			to: named(services.webSearch, 'No search service is set up'),
			detail: services.localOnly
				? 'MOONDAY does not search the web, and does not open links you share.'
				: 'Search words. The AI service picks them from what you wrote, or searches the web itself. Pages that are read, and links you preview, see this server’s address.'
		},
		{
			what: 'When a reply is read aloud',
			to: 'Nobody in English, if Kokoro runs here',
			detail: services.localOnly
				? 'Otherwise, and in other languages, your browser speaks, with voices that are on your device.'
				: 'Otherwise, and in other languages, your browser speaks. Some browsers fetch their voices online and send the text for that.'
		}
	]);
</script>

{#if services.localOnly}
	<p class="mb-3 rounded-xl border border-cyan-glow/25 bg-cyan-glow/5 p-3 text-sm text-pale-silver">
		This MOONDAY is set to stay local. Everything below happens on the machine it runs on, or on
		your own network, and nothing is sent to an online service.
	</p>
{/if}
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
{#if !services.localOnly}
	<p class="text-xs text-slate-gray">
		These services have their own rules about what they keep. Recalling memories and working out
		your trends happen on this machine.
	</p>
{/if}
