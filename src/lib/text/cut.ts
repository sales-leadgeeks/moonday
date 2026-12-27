import { writingTexts } from '$lib/i18n/writing-page';
import { uiStore } from '$lib/stores/ui.svelte';

/** A browser cuts what is pasted at `maxlength` and says nothing. Whoever pasted a long text would miss its end only later. */
export function tellIfCut(event: ClipboardEvent & { currentTarget: HTMLTextAreaElement }) {
	const { value, maxLength, selectionStart, selectionEnd } = event.currentTarget;
	const pasted = event.clipboardData?.getData('text').replace(/\r\n?/g, '\n') ?? '';
	const room = maxLength - (value.length - (selectionEnd - selectionStart));
	if (maxLength > 0 && pasted.length > room)
		uiStore.setNotice(writingTexts.writing.cut(maxLength), 'error');
}
