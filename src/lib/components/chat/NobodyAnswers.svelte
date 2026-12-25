<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { resolve } from '$app/paths';

	/** On an installation without any AI service: said before somebody writes, not after. */
</script>

<section
	aria-labelledby="nobody-answers"
	class="mx-auto my-6 max-w-lg rounded-3xl border border-moon-yellow/20 bg-moon-yellow/6 p-5 text-sm text-pale-silver"
>
	<h2 id="nobody-answers" class="font-display text-base font-semibold text-soft-white">
		{chatTexts.chat.nobodyAnswers}
	</h2>
	<p class="mt-2 leading-relaxed">{chatTexts.chat.nobodyAnswersNote}</p>
	<p class="mt-2 flex flex-wrap gap-x-4">
		<a
			href={resolve('/journal/write')}
			class="inline-flex min-h-11 items-center font-semibold text-cyan-ink underline-offset-4 hover:underline"
		>
			{chatTexts.chat.writeInJournal}
		</a>
		<a
			href={resolve('/')}
			class="inline-flex min-h-11 items-center font-semibold text-cyan-ink underline-offset-4 hover:underline"
		>
			{chatTexts.chat.checkInInstead}
		</a>
	</p>
</section>
