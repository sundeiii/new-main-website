import type { RequestHandler } from '@sveltejs/kit';
import { isSettingKey } from '$lib/siteSettings';
import { getSetting } from '$lib/server/settings';

// Settings that should show the moment they're saved in admin, so they skip Vercel's cache
// (they're tiny, and reading one is a single database row).
const LIVE = new Set(['live', 'seasonal', 'status', 'weather']);

// Only for browsers that unlocked the secret theme (the layout sets this cookie when they do).
// Anyone else gets the same answer as for a key that doesn't exist.
const UNLOCK_COOKIE = 'site-extra';
const unlocked = (request: Request) => (request.headers.get('cookie') ?? '').split(/;\s*/).includes(`${UNLOCK_COOKIE}=1`);

// Public, read-only page content (home intro, /now, /osu, /music).
export const GET: RequestHandler = async ({ params, request }) => {
	const unknown = () => new Response(JSON.stringify({ error: 'Unknown key' }), { status: 404, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
	if (!isSettingKey(params.key)) return unknown();
	if (params.key === 'aboutAlt') {
		if (!unlocked(request)) return unknown();
		return new Response(JSON.stringify(await getSetting('aboutAlt')), {
			headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', Vary: 'Cookie' }
		});
	}
	return new Response(JSON.stringify(await getSetting(params.key)), {
		headers: { 'Content-Type': 'application/json', 'Cache-Control': LIVE.has(params.key) ? 'no-store' : 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' }
	});
};
