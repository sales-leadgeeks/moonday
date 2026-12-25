<script lang="ts">
	import { formatList, t } from '$lib/i18n';
	import type { ExternalServices } from '$lib/types/privacy';

	let { services }: { services: ExternalServices } = $props();

	const NO_AI = t.privacy.nobodyAi;
	const NO_VISION = t.privacy.nobodyVision;
	const named = (services: string[], nobody: string) =>
		services.length ? formatList(services, 'and') : nobody;

	/** What becomes of the words of a message, by how many services may see them. */
	const sharing = $derived(
		services.localOnly || services.ai.length === 1
			? t.privacy.sharingOne
			: services.staysWith
				? t.privacy.sharingLocal(services.staysWith)
				: t.privacy.sharingMany
	);
	const flows = $derived([
		{
			what: t.privacy.whenMessage,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: t.privacy.whenMessageDetail(sharing)
		},
		{
			what: t.privacy.whenReflection,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: t.privacy.whenReflectionDetail
		},
		{
			what: t.privacy.whenPreview,
			to: services.staysWith ?? named(services.ai, NO_AI),
			detail: t.privacy.whenPreviewDetail
		},
		{
			what: t.privacy.whenPhoto,
			to: services.staysWith ?? named(services.images, NO_VISION),
			detail: t.privacy.whenPhotoDetail
		},
		{
			what: t.privacy.whenVideo,
			to: named(services.videos, NO_VISION),
			detail: t.privacy.whenVideoDetail
		},
		...(services.localOnly
			? []
			: [
					{
						what: t.privacy.whenLink,
						to: services.staysWith ?? named(services.ai, t.privacy.nobodyAi),
						detail: t.privacy.whenLinkDetail
					}
				]),
		{
			what: t.privacy.whenDictate,
			to: services.transcription ?? t.privacy.nobodyDictation,
			detail: services.transcription ? t.privacy.whenDictateDetail : t.privacy.neverRecords
		},
		{
			what: t.privacy.whenResearch,
			to: named(services.webSearch, t.privacy.noSearchService),
			detail: services.localOnly ? t.privacy.noResearchLocal : t.privacy.whenResearchDetail
		},
		{
			what: t.privacy.whenSpoken,
			to: t.privacy.nobodySpoken,
			detail: services.localOnly ? t.privacy.whenSpokenLocal : t.privacy.whenSpokenDetail
		},
		...(services.localOnly
			? []
			: [
					{
						what: t.privacy.whenFirstStarted,
						to: t.privacy.modelLibrary,
						detail: t.privacy.whenFirstStartedDetail
					}
				])
	]);
</script>

{#if services.localOnly}
	<p class="mb-3 rounded-xl border border-cyan-glow/25 bg-cyan-glow/5 p-3 text-sm text-pale-silver">
		{t.privacy.staysLocal}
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
		{t.privacy.ownRules}
	</p>
{/if}
