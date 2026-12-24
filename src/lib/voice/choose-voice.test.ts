import { describe, expect, it } from 'vitest';
import { chooseVoice } from './choose-voice';

const online = { name: 'Google Bahasa Indonesia', lang: 'id-ID', localService: false };
const device = { name: 'Damayanti', lang: 'id-ID', localService: true };
const english = { name: 'Samantha', lang: 'en-US', localService: true };
const ask = (voices: (typeof online)[], options: Partial<Parameters<typeof chooseVoice>[1]> = {}) =>
	chooseVoice(voices, {
		language: 'id-ID',
		chosenName: '',
		mustStay: false,
		isAutomatic: true,
		...options
	});

describe('which voice reads a reply', () => {
	it('is one on the device, even when an online one sounds better', () => {
		expect(ask([online, english, device])).toBe(device);
		expect(ask([online, english, device], { isAutomatic: false })).toBe(device);
	});

	it('is an online one only when the user asks for it', () => {
		expect(ask([online, english])).toBeNull();
		expect(ask([online, english], { isAutomatic: false })).toBe(online);
		expect(ask([online, device], { chosenName: online.name })).toBe(online);
	});

	it('is never an online one when the words are to stay here', () => {
		const stay = { mustStay: true, isAutomatic: false };
		expect(ask([online], stay)).toBeNull();
		expect(ask([online, device], { ...stay, chosenName: online.name })).toBe(device);
	});

	it('is nobody rather than one in another language', () => {
		expect(ask([english], { isAutomatic: false })).toBeNull();
	});

	it('is not the picked one when that speaks another language', () => {
		expect(ask([english, device], { chosenName: english.name, isAutomatic: false })).toBe(device);
		expect(ask([english], { chosenName: english.name, isAutomatic: false })).toBeNull();
	});
});
