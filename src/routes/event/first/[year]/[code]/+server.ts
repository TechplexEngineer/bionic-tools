import { error, redirect } from '@sveltejs/kit';
import { findFirstInspiresUrl, frcEventsUrl } from '$lib/firstEvents';
import type { RequestHandler } from './$types';

// firstinspires.org pages use a numeric id that is only published on the FRC Events page,
// so look it up on click. If that fails, send the visitor to the FRC Events page itself.
export const GET = (async ({ params, fetch, setHeaders }) => {
	const { year, code } = params;
	if (!/^\d{4}$/.test(year) || !/^[a-z0-9]+$/i.test(code)) throw error(404, 'Unknown event');

	const eventsUrl = frcEventsUrl(year, code);
	let target: string | null = null;
	try {
		const res = await fetch(eventsUrl);
		if (res.ok) target = findFirstInspiresUrl(await res.text());
	} catch {
		// fall through to the FRC Events page
	}

	if (target) setHeaders({ 'cache-control': 'public, max-age=86400' });
	throw redirect(302, target ?? eventsUrl);
}) satisfies RequestHandler;
