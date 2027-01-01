import { TBA_API_KEY } from '$env/static/private';
import type { PageServerLoad } from './$types';

const TEAM_KEY = 'frc4909';
const TEAM_NUMBER = 4909;

export const load = (async ({ url, fetch }) => {
	const fetchEvents = async (year: number): Promise<any[]> => {
		try {
			const res = await fetch(
				`https://www.thebluealliance.com/api/v3/team/${TEAM_KEY}/events/${year}`,
				{ headers: { 'X-TBA-Auth-Key': TBA_API_KEY, accept: 'application/json' } }
			);
			return res.ok ? (await res.json<any[]>()) ?? [] : [];
		} catch {
			return [];
		}
	};

	// Computed per request: a module-level value would go stale in a long-lived worker.
	const now = new Date();
	const currentYear = now.getFullYear();
	const nextYear = currentYear + 1;
	const today = now.toISOString().slice(0, 10);

	const requestedYear = parseInt(url.searchParams.get('year') ?? '') || null;
	const [requestedOrCurrent, nextEvents] = await Promise.all([
		fetchEvents(requestedYear ?? currentYear),
		fetchEvents(nextYear)
	]);

	// Next season's events are published in the fall. Offer that year once there are any, and
	// default to it as soon as this year's events are all over.
	const hasNextSeason = nextEvents.length > 0;
	const currentYearDone = !requestedOrCurrent.some((e) => e.end_date >= today);
	const showNext = requestedYear === null && hasNextSeason && currentYearDone;

	const year = showNext ? nextYear : requestedYear ?? currentYear;
	const events = showNext ? nextEvents : requestedOrCurrent;
	const latestYear = hasNextSeason ? nextYear : currentYear;

	const processedEvents = events.map((event: any) => {
		let displayWeek = event.week;
		if (displayWeek === null || displayWeek === undefined) {
			if (event.event_type === 100) displayWeek = -1; // Week 0 for Preseason
		}
		return { ...event, displayWeek };
	});

	const sortedEvents = processedEvents.sort((a: any, b: any) => {
		// Championship/off-season/preseason events have no week — sort preseason first, others last
		const PRESEASON = -1;
		const SORT_LAST = 99;
		
		const weekA = a.displayWeek ?? (a.event_type === 100 ? PRESEASON : SORT_LAST);
		const weekB = b.displayWeek ?? (b.event_type === 100 ? PRESEASON : SORT_LAST);
		
		if (weekA !== weekB) return weekA - weekB;
		return (a.start_date || '').localeCompare(b.start_date || '');
	});

	return {
		year,
		latestYear,
		teamNumber: TEAM_NUMBER,
		events: sortedEvents
	};
}) satisfies PageServerLoad;
