<script lang="ts">
	import { formatList, t } from '$lib/i18n';
	import { privacyTexts } from '$lib/i18n/privacy-page';
	import type { ExternalServices } from '$lib/types/privacy';

	let { services }: { services: ExternalServices } = $props();

	const NO_AI = t.privacy.nobodyAi;
	const NO_VISION = privacyTexts.page.nobodyVision;
	const named = (services: string[], nobody: string) =>
		services.length ? formatList(services, 'and') : nobody;

	/** What becomes of the words of a message, by how many services may see them. */
	const sharing = $derived(
		!services.ai.length
			? ''
			: services.localOnly || services.ai.length === 1
				? privacyTexts.page.sharingOne
				: services.staysWith
					? privacyTexts.page.sharingLocal(services.staysWith)
					: privacyTexts.page.sharingMany
	);
	const flows = $derived([
		{
			what: privacyTexts.page.whenMessage,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: privacyTexts.page.whenMessageDetail(sharing)
		},
		{
			what: privacyTexts.page.whenReflection,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: privacyTexts.page.whenReflectionDetail
		},
		{
			what: privacyTexts.page.whenPreview,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: privacyTexts.page.whenPreviewDetail
		},
		{
			what: privacyTexts.page.whenPhoto,
			to: services.staysWith ?? named(services.images, NO_VISION),
			detail: privacyTexts.page.whenPhotoDetail
		},
		{
			what: privacyTexts.page.whenVideo,
			to: named(services.videos, NO_VISION),
			detail: privacyTexts.page.whenVideoDetail
		},
		...(services.localOnly
			? []
			: [
					{
						what: privacyTexts.page.whenLink,
						to: services.staysWith ?? named(services.ai, t.privacy.nobodyAi),
						detail: privacyTexts.page.whenLinkDetail
					}
				]),
		{
			what: privacyTexts.page.whenDictate,
			to: services.transcription ?? privacyTexts.page.nobodyDictation,
			detail: services.transcription
				? privacyTexts.page.whenDictateDetail
				: privacyTexts.page.neverRecords
		},
		{
			what: privacyTexts.page.whenResearch,
			to: named(services.webSearch, privacyTexts.page.noSearchService),
			detail: services.localOnly
				? privacyTexts.page.noResearchLocal
				: privacyTexts.page.whenResearchDetail
		},
		{
			what: privacyTexts.page.whenSpoken,
			to: services.voiceElsewhere
				? privacyTexts.page.spokenElsewhere(services.voiceElsewhere)
				: privacyTexts.page.nobodySpoken,
			detail: services.localOnly
				? privacyTexts.page.whenSpokenLocal
				: privacyTexts.page.whenSpokenDetail
		},
		...(services.localOnly
			? []
			: [
					{
						what: privacyTexts.page.whenFirstStarted,
						to: privacyTexts.page.modelLibrary,
						detail: privacyTexts.page.whenFirstStartedDetail
					}
				])
	]);
</script>

{#if services.localOnly}
	<p class="mb-3 rounded-xl border border-cyan-glow/25 bg-cyan-glow/5 p-3 text-sm text-pale-silver">
		{privacyTexts.page.staysLocal}
	</p>
{/if}
<dl class="divide-y divide-slate-gray/10">
	{#each flows as flow (flow.what)}
		<div class="py-3 first:pt-0 last:pb-0">
			<dt class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<span class="text-sm font-semibold text-soft-white">{flow.what}</span>
				<span class="text-xs font-semibold text-cyan-ink">{flow.to}</span>
			</dt>
			<dd class="mt-1 text-xs text-slate-gray">{flow.detail}</dd>
		</div>
	{/each}
</dl>
{#if !services.localOnly}
	<p class="text-xs text-slate-gray">
		{privacyTexts.page.ownRules}
	</p>
{/if}
