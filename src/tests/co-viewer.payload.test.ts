import { describe, expect, it } from 'vitest';
import {
	coViewerLettersOver,
	MAX_CHAT_MESSAGE_LENGTH,
	buildCoViewerPayload
} from '$lib/chat/co-viewer-payload';
import { CO_VIEWER_MODES } from '$lib/types/co-viewer';
import { linkLabel, sharedContextFor } from '$lib/chat/shared-context';
import type { ImageAttachment, UrlContext } from '$lib/types/multimodal';

const LINK: UrlContext = {
	url: 'https://www.example.com/post/1',
	title: 'A viral post',
	content: 'Preview text.'
};
const SHOT: ImageAttachment = {
	id: 'img-1',
	name: 'screenshot.png',
	mediaType: 'image/png',
	dataUrl: 'data:image/png;base64,AAAA'
};

describe('buildCoViewerPayload', () => {
	it.each(CO_VIEWER_MODES)('%s: says how much of a text is too much, and cuts nothing', (mode) => {
		const lines = Array.from({ length: 900 }, () => 'abcd').join('\n');
		for (const content of ['x'.repeat(MAX_CHAT_MESSAGE_LENGTH), lines + lines]) {
			const over = coViewerLettersOver(content, mode);
			expect(over).toBeGreaterThan(0);
			const payload = buildCoViewerPayload({ content, mode, images: [] });
			expect(payload?.message.length).toBe(MAX_CHAT_MESSAGE_LENGTH + over);
		}
		const fits = 'x'.repeat(MAX_CHAT_MESSAGE_LENGTH - 400);
		expect(coViewerLettersOver(fits, mode)).toBe(0);
		expect(buildCoViewerPayload({ content: fits, mode, images: [] })?.message).toContain(fits);
	});

	it('carries the mode and the link preview', () => {
		const payload = buildCoViewerPayload({
			content: 'Look at this',
			mode: 'reality_check',
			images: [],
			urlContext: LINK
		});
		expect(payload?.options).toEqual({
			doNotRemember: true,
			coViewerMode: 'reality_check',
			urlContext: LINK
		});
		expect(payload?.message).toBe(
			'I brought something I saw online. Please give me a reality check on it.\n\n> Look at this'
		);
	});

	it('marks every line as quoted, whatever ends it', () => {
		const payload = buildCoViewerPayload({
			content: 'one\ntwo\r\nthree\rfour\u2028five',
			mode: 'read_the_room',
			images: []
		});
		expect(payload?.message.split('\n').slice(2)).toEqual([
			'> one',
			'> two',
			'> three',
			'> four',
			'> five'
		]);
	});

	it('omits a removed chip entirely', () => {
		const payload = buildCoViewerPayload({
			content: 'Look at this',
			mode: 'read_the_room',
			images: [],
			urlContext: null
		});
		expect(payload?.options).not.toHaveProperty('urlContext');
		expect(payload?.options).not.toHaveProperty('images');
		expect(payload?.options.coViewerMode).toBe('read_the_room');
	});

	it('sends screenshots and allows an attachment-only submission', () => {
		const payload = buildCoViewerPayload({
			content: '  ',
			mode: 'help_me_respond',
			images: [SHOT],
			urlContext: LINK
		});
		expect(payload?.options.images).toEqual([SHOT]);
		expect(payload?.message).toBe(
			'I brought something I saw online (a screenshot and a link). Please help me respond to it.'
		);
	});

	it('returns null when there is nothing to send', () => {
		expect(
			buildCoViewerPayload({ content: ' ', mode: 'read_the_room', images: [], urlContext: null })
		).toBeNull();
	});
});

describe('sharedContextFor', () => {
	it('labels images, videos and links in display order', () => {
		expect(
			sharedContextFor({
				images: [SHOT],
				videos: [{ name: 'clip.mp4' }],
				urlContext: LINK
			})
		).toEqual([
			{ kind: 'image', label: 'screenshot.png' },
			{ kind: 'video', label: 'clip.mp4' },
			{ kind: 'link', label: 'A viral post' }
		]);
	});

	it('falls back to the host for an untitled link', () => {
		expect(linkLabel({ ...LINK, title: ' ' })).toBe('example.com');
		expect(sharedContextFor({})).toEqual([]);
	});
});
