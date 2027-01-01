import { describe, expect, it } from 'vitest';
import { findFirstInspiresUrl, getFirstLinks } from './firstEvents';

describe('getFirstLinks', () => {
	it('links official events using the event code', () => {
		expect(getFirstLinks({ year: 2027, event_code: 'mabil', event_type: 1 })).toEqual({
			frcEvents: 'https://frc-events.firstinspires.org/2027/MABIL',
			firstInspires: '/event/first/2027/mabil'
		});
	});

	it('prefers the FIRST event code when it differs', () => {
		const links = getFirstLinks({
			year: 2027,
			event_code: 'new',
			first_event_code: 'newton',
			event_type: 3
		});
		expect(links?.frcEvents).toBe('https://frc-events.firstinspires.org/2027/NEWTON');
	});

	it('omits links for offseason events FIRST does not list', () => {
		expect(getFirstLinks({ year: 2026, event_code: 'xyz', event_type: 99 })).toBeNull();
		expect(getFirstLinks(null)).toBeNull();
	});
});

describe('findFirstInspiresUrl', () => {
	it('extracts the event id', () => {
		const html = '<a href="https://www.firstinspires.org/event-detail?eventId=80245">Info</a>';
		expect(findFirstInspiresUrl(html)).toBe(
			'https://www.firstinspires.org/event-detail?eventId=80245'
		);
	});

	it('returns null without an event link', () => {
		expect(findFirstInspiresUrl('<a href="https://www.firstinspires.org/">FIRST</a>')).toBeNull();
	});
});
