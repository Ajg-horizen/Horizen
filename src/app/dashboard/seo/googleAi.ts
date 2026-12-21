import { unstable_cache } from 'next/cache'
import {
	fetchSearchConsoleGenerativeAi,
	type SearchConsoleGenerativeAiRow,
} from '@/lib/search-console'

/**
 * Klik og visninger fra Googles AI-svar (AI Overviews og AI Mode) til fanen
 * AI-søgning (Andreas 21/12-2026). Samme tal som Search Console-rapporten
 * "Generative AI features", hentet med samme Google-adgang som de andre
 * Search Console-tal (GOOGLE_OAUTH_* + SEARCH_CONSOLE_SITE).
 *
 * Besøg fra ChatGPT, Perplexity osv. tælles af sitet selv (AiVisitsSection).
 * De to tal overlapper ikke: et klik fra Googles AI-svar kommer fra google.com.
 *
 * Følger samme rytme som de månedlige Search Console-tal (Andreas 21/12-2026):
 * kun hele måneder, og en ny måned kommer med den 3. i måneden efter. Google
 * spørges derfor reelt én gang om måneden, og tallene står stille imellem.
 *
 * Lokalt uden Google-adgang vises tydeligt markerede eksempeldata; i
 * produktion aldrig. Mangler adgangen, eller fejler Google, vises intet tal.
 */

export type GoogleAiMonth = { month: string; clicks: number; impressions: number }
export type GoogleAiPage = { page: string; clicks: number; impressions: number }
export type GoogleAi = {
	/** Fra første måned med visninger til seneste udgivne måned, nyeste først. */
	months: GoogleAiMonth[]
	/** Sider med visninger i hele perioden, flest klik først. */
	pages: GoogleAiPage[]
	demo: boolean
}

const MONTHS_BACK = 15

function isoDay(d: Date) {
	return d.toISOString().slice(0, 10)
}

/**
 * Seneste udgivne måned ('ÅÅÅÅ-MM'): forrige måned fra den 3., ellers måneden
 * før (samme regel som searchTrend.ts og de månedlige nøgletal).
 */
export function publishedMonth(now = new Date()): string {
	const back = now.getUTCDate() >= 3 ? 1 : 2
	const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1))
	return d.toISOString().slice(0, 7)
}

/** De 15 seneste udgivne måneder, fra den 1. til sidste dag i den udgivne måned. */
function period(now = new Date()) {
	const [y, m] = publishedMonth(now).split('-').map(Number)
	const start = new Date(Date.UTC(y, m - MONTHS_BACK, 1))
	const end = new Date(Date.UTC(y, m, 0))
	return { startDate: isoDay(start), endDate: isoDay(end) }
}

/** Måneder fra `first` til seneste udgivne måned, nyeste først. */
function monthList(first: string, now = new Date()): string[] {
	const last = publishedMonth(now)
	const out: string[] = []
	let [y, m] = first.split('-').map(Number)
	while (`${y}-${String(m).padStart(2, '0')}` <= last) {
		out.push(`${y}-${String(m).padStart(2, '0')}`)
		m === 12 ? (y++, (m = 1)) : m++
	}
	return out.reverse()
}

function build(
	days: SearchConsoleGenerativeAiRow[],
	pages: SearchConsoleGenerativeAiRow[],
	demo: boolean,
): GoogleAi {
	const byMonth = new Map<string, GoogleAiMonth>()
	for (const d of days) {
		const month = d.key.slice(0, 7)
		const cur = byMonth.get(month) ?? { month, clicks: 0, impressions: 0 }
		cur.clicks += d.clicks
		cur.impressions += d.impressions
		byMonth.set(month, cur)
	}
	const first = [...byMonth.values()]
		.filter((m) => m.impressions > 0)
		.map((m) => m.month)
		.sort()[0]
	return {
		months: first
			? monthList(first).map(
					(month) => byMonth.get(month) ?? { month, clicks: 0, impressions: 0 },
				)
			: [],
		pages: pages
			.filter((p) => p.impressions > 0)
			.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
			.map((p) => ({ page: p.key, clicks: p.clicks, impressions: p.impressions })),
		demo,
	}
}

// Nøglen indeholder perioden, så en ny måned (den 3.) giver et nyt opslag.
// Ellers holdes svaret i op til 32 dage.
const fetchCached = unstable_cache(
	async (site: string, startDate: string, endDate: string, dimension: 'date' | 'page') =>
		fetchSearchConsoleGenerativeAi(site, startDate, endDate, dimension),
	['gsc-generative-ai'],
	{ revalidate: 60 * 60 * 24 * 32 },
)

/** Eksempeldata, kun til lokal visning uden Google-adgang. */
function demoData(): GoogleAi {
	const now = new Date()
	const days: SearchConsoleGenerativeAiRow[] = []
	const [py, pm] = publishedMonth(now).split('-').map(Number)
	const last = Date.UTC(py, pm, 0)
	for (let i = 80; i >= 0; i--) {
		const d = new Date(last - i * 864e5)
		const wave = Math.max(0, Math.round(3 + Math.sin(i * 0.9) * 3))
		days.push({ key: isoDay(d), impressions: wave, clicks: i % 9 === 0 ? 1 : 0 })
	}
	return build(
		days,
		[
			{ key: '/', clicks: 9, impressions: 160 },
			{ key: '/ydelser', clicks: 2, impressions: 31 },
			{ key: '/om-os', clicks: 1, impressions: 12 },
		],
		true,
	)
}

export async function getGoogleAi(): Promise<GoogleAi | null> {
	const site = process.env.SEARCH_CONSOLE_SITE
	const hasAccess =
		site &&
		process.env.GOOGLE_OAUTH_CLIENT_ID &&
		process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
		process.env.GOOGLE_OAUTH_REFRESH_TOKEN

	if (!hasAccess)
		return process.env.NODE_ENV === 'development' ? demoData() : null

	const { startDate, endDate } = period()
	try {
		const [days, pages] = await Promise.all([
			fetchCached(site, startDate, endDate, 'date'),
			fetchCached(site, startDate, endDate, 'page'),
		])
		return build(days, pages, false)
	} catch (err) {
		console.error('[dashboard] Kunne ikke hente Googles AI-svar fra Search Console:', err)
		return null
	}
}
