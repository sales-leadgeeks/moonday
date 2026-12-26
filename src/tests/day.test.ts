import { describe, expect, it } from 'vitest';
import { addDays, dayIn, isTimeZone, localTimeZone, startOfDay } from '../lib/time/day';
import { timeZoneSchema } from '../lib/server/http/schemas';

const at = (iso: string) => new Date(iso);

describe('days where the user is', () => {
	it('knows which day it is there', () => {
		const lateEvening = at('2026-07-10T23:30:00Z');
		expect(dayIn('UTC', lateEvening)).toBe('2026-07-10');
		expect(dayIn('Asia/Jakarta', lateEvening)).toBe('2026-07-11');
		expect(dayIn('America/Los_Angeles', lateEvening)).toBe('2026-07-10');
	});

	it.each([
		['UTC', '2026-07-10', '2026-07-10T00:00:00.000Z'],
		['Asia/Jakarta', '2026-07-10', '2026-07-09T17:00:00.000Z'],
		['Asia/Kolkata', '2026-07-10', '2026-07-09T18:30:00.000Z'],
		['Pacific/Auckland', '2026-01-10', '2026-01-09T11:00:00.000Z'],
		// The day clocks change: still the offset of that midnight.
		['Europe/Berlin', '2026-03-29', '2026-03-28T23:00:00.000Z'],
		['Europe/Berlin', '2026-03-30', '2026-03-29T22:00:00.000Z'],
		['Europe/Berlin', '2026-10-25', '2026-10-24T22:00:00.000Z'],
		['America/New_York', '2026-11-02', '2026-11-02T05:00:00.000Z'],
		// They change two hours before midnight there, so the first look finds the old offset.
		['America/Nuuk', '2024-03-31', '2024-03-31T01:00:00.000Z'],
		// Clocks went from 23:59 to 01:00, so this day had no midnight.
		['America/Sao_Paulo', '2018-11-04', '2018-11-04T03:00:00.000Z']
	])('%s: %s begins at %s', (zone, day, start) => {
		expect(startOfDay(day, zone).toISOString()).toBe(start);
		expect(dayIn(zone, startOfDay(day, zone))).toBe(day);
		expect(dayIn(zone, new Date(startOfDay(day, zone).getTime() - 1))).toBe(addDays(day, -1));
	});

	it('counts days across months, years and leap days', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
		expect(addDays('2026-07-10', 0)).toBe('2026-07-10');
	});

	it('tells a time zone from nonsense', () => {
		expect(isTimeZone('Asia/Jakarta')).toBe(true);
		for (const value of ['', 'Moon/Base', '../../etc']) expect(isTimeZone(value)).toBe(false);
	});

	it('answers somebody whose zone only their browser knows', () => {
		expect(timeZoneSchema.parse('Asia/Jakarta')).toBe('Asia/Jakarta');
		for (const unknown of ['Etc/Unknown', 'America/Not_Yet_Heard_Of', undefined]) {
			expect(timeZoneSchema.parse(unknown)).toBe(localTimeZone());
		}
	});
});
