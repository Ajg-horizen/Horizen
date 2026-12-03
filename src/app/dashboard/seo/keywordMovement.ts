import { unstable_cache } from 'next/cache'
import { fetchSearchConsoleQueryRange } from '@/lib/search-console'
import { brandQueryPattern, siteLaunchDate } from './data'

/**
 * Søgeord i bevægelse (Andreas 3/12-2026): placering, visninger og klik pr.
 * søgning i to perioder fra Google Search Console, så dashboardet kan vise, hvad
 * der går frem og tilbage, både samlet (Synlighed) og pr. side (Sider & søgeord).
 *
 * Perioder: den seneste hele måned mod måneden før (ny måned fra den 3., som de
 * øvrige tal). Gik sitet live i løbet af de to måneder, sammenlignes første og
 * anden halvdel af tiden siden lanceringen i den seneste måned i stedet, så en
 * gammel side aldrig sammenlignes med den nye.
 */

export type MovementPoint = { position: number; impressions: number; clicks: number }
export type MovementRow = {
	query: string
	before: MovementPoint | null
	now: MovementPoint | null
	/** Pladser fremad (positivt = bedre). null, hvis den ikke var med i begge perioder. */
	change: number | null
	brand: boolean
}
export type KeywordMovement = {
	before: { from: string; to: string; label: string }
	now: { from: string; to: string; label: string }
	/** Nøgle: søgningen med små bogstaver. */
	rows: Record<string, MovementRow>
}

const MONTHS = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december']
const iso = (d: Date) => d.toISOString().slice(0, 10)
const day = (s: string) => new Date(`${s}T00:00:00Z`)
const label = (from: string, to: string) => {
	const f = day(from)
	const t = day(to)
	return f.getUTCMonth() === t.getUTCMonth()
		? `${f.getUTCDate()}.-${t.getUTCDate()}. ${MONTHS[t.getUTCMonth()]}`
		: `${f.getUTCDate()}. ${MONTHS[f.getUTCMonth()]}-${t.getUTCDate()}. ${MONTHS[t.getUTCMonth()]}`
}

function periods(now = new Date()) {
	const back = now.getUTCDate() >= 3 ? 1 : 2
	const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back + 1, 0))
	const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1))
	const prevStart = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 1, 1))
	const prevEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0))
	const launch = siteLaunchDate ? day(siteLaunchDate) : null
	if (launch && launch > prevStart && launch <= end) {
		// Lanceret for nylig: to halvdele af tiden siden lanceringen
		const from = launch > start ? launch : start
		const days = Math.round((end.getTime() - from.getTime()) / 864e5) + 1
		const mid = new Date(from.getTime() + (Math.ceil(days / 2) - 1) * 864e5)
		const nowFrom = new Date(mid.getTime() + 864e5)
		return {
			before: { from: iso(from), to: iso(mid) },
			now: { from: iso(nowFrom), to: iso(end) },
		}
	}
	return {
		before: { from: iso(prevStart), to: iso(prevEnd) },
		now: { from: iso(start), to: iso(end) },
	}
}

const fetchCached = unstable_cache(
	async (site: string, from: string, to: string) => fetchSearchConsoleQueryRange(site, from, to),
	['gsc-queries-range'],
	{ revalidate: 60 * 60 * 24 * 32 },
)

export async function getKeywordMovement(): Promise<KeywordMovement | null> {
	const site = process.env.SEARCH_CONSOLE_SITE
	if (
		!site ||
		!process.env.GOOGLE_OAUTH_CLIENT_ID ||
		!process.env.GOOGLE_OAUTH_CLIENT_SECRET ||
		!process.env.GOOGLE_OAUTH_REFRESH_TOKEN
	)
		return null
	const p = periods()
	try {
		const [a, b] = await Promise.all([
			fetchCached(site, p.before.from, p.before.to),
			fetchCached(site, p.now.from, p.now.to),
		])
		const rows: Record<string, MovementRow> = {}
		const point = (q: { position: number; impressions: number; clicks: number }) => ({
			position: q.position,
			impressions: q.impressions,
			clicks: q.clicks,
		})
		for (const q of a) {
			const k = q.query.toLowerCase().trim()
			rows[k] = { query: q.query, before: point(q), now: null, change: null, brand: false }
		}
		for (const q of b) {
			const k = q.query.toLowerCase().trim()
			rows[k] = { ...(rows[k] ?? { query: q.query, before: null, change: null, brand: false }), now: point(q) }
		}
		for (const r of Object.values(rows)) {
			r.brand = brandQueryPattern ? brandQueryPattern.test(r.query) : false
			r.change = r.before && r.now ? Math.round((r.before.position - r.now.position) * 10) / 10 : null
		}
		return {
			before: { ...p.before, label: label(p.before.from, p.before.to) },
			now: { ...p.now, label: label(p.now.from, p.now.to) },
			rows,
		}
	} catch (err) {
		console.error('[dashboard] Kunne ikke hente søgeord til sammenligning:', err)
		return null
	}
}
