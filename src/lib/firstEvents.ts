const FRC_EVENTS_URL = 'https://frc-events.firstinspires.org';

// TBA event types 0-6 are FIRST-run (regional, district, championship). 99 = offseason, 100 = preseason.
const LAST_OFFICIAL_EVENT_TYPE = 6;

export interface FirstLinks {
	frcEvents: string;
	/** Our own route, which looks up the numeric FIRST event id and redirects. */
	firstInspires: string;
}

export function frcEventsUrl(year: number | string, code: string): string {
	return `${FRC_EVENTS_URL}/${year}/${code.toUpperCase()}`;
}

/** Links to FIRST's pages for a TBA event, or null when FIRST has no page for it. */
export function getFirstLinks(event: any): FirstLinks | null {
	if (!event) return null;
	const isOfficial = event.event_type >= 0 && event.event_type <= LAST_OFFICIAL_EVENT_TYPE;
	const code = event.first_event_code || (isOfficial ? event.event_code : null);
	if (!code) return null;
	return {
		frcEvents: frcEventsUrl(event.year, code),
		firstInspires: `/event/first/${event.year}/${code.toLowerCase()}`
	};
}

/** Finds the firstinspires.org event page linked from an FRC Events page. */
export function findFirstInspiresUrl(html: string): string | null {
	const id = html.match(/firstinspires\.org\/event-detail\/?\?eventId=(\d+)/i)?.[1];
	return id ? `https://www.firstinspires.org/event-detail?eventId=${id}` : null;
}
