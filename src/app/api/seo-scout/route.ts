import { NextResponse, type NextRequest } from 'next/server'
import { writeClient } from '@/sanity/lib/writeClient'
import {
	SESSION_COOKIE,
	sessionSecret,
	verifySession,
} from '@/lib/dashboard-session'

export const runtime = 'nodejs'

/**
 * Horizens svar på SEO-spejderens månedsrapport (Andreas 27/11-2026).
 * Kun Horizen-rollen; uden DASHBOARD_SESSION_SECRET kun åbent lokalt.
 *
 * Body (altid med month: 'ÅÅÅÅ-MM'):
 * - { action: 'log', key, decision: 'godkendt' | 'afvist' | 'afventer' }
 *   Godkender eller afviser et forslag til aktivitetsloggen. Der sættes ALDRIG
 *   timer på den enkelte post (Andreas 27/11-2026); han lægger timerne for
 *   gennemgangen ind samlet, når han er færdig.
 * - { action: 'post-logs' }  Sender alle godkendte logforslag til aktivitetsloggen
 *   på én gang (status "tilfoejet", dato = i dag). "Godkend" alene poster intet
 *   (Andreas 27/11-2026), så posterne altid står i trin-rækkefølge.
 * - { action: 'work', key, status: 'ny' | 'laest' | 'loest' }  Status på et punkt i
 *   arbejdslisten (Andreas 27/11-2026). "laest" = Claude må løse det; "loest"
 *   sætter Andreas selv. key er "a:<handling>", "s:<trin>" eller "c:<overført>".
 * - { action: 'decide', key, decision: 'godkendt' | 'afvist' | 'ret' | 'afventer', comment? }
 *   Andreas' svar på en af holdets handlinger (Andreas 4/12-2026: forbered,
 *   godkend, udgiv). Holdet har gjort arbejdet på forhånd; intet er live, før
 *   han godkender. Godkend på en Sanity-handling udgiver ændringerne (kun hvis
 *   feltet stadig har den værdi, holdet så, og siden ingen kladde har) og
 *   skriver logposten i aktivitetsloggen med det samme. Godkend på en kode-
 *   handling betyder "Claude må løse den" (work: laest); logposten skrives, når
 *   den er løst. Ret kræver en kommentar og går tilbage til holdet. Estimatet
 *   er kun til Andreas og kommer aldrig på logposten.
 * - { action: 'insight', insight }  (ubrugt) Andreas' indsigt i en kundebesked.
 * - { action: 'message', ready: boolean }  Kladden er klar til fanen Beskeder.
 *
 * Gemmes i dokumentet "seo-scout.ÅÅÅÅ-MM" (type seoScoutReport), som
 * spejderen selv opretter.
 */
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/
const KEY = /^[A-Za-z0-9_-]{1,64}$/
const WORK_KEY = /^[asc]:[A-Za-z0-9_-]{1,64}$/
const MAX_TEXT = 3000

export async function POST(request: NextRequest) {
	const secret = sessionSecret()
	const session = secret
		? await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret)
		: null
	const local = !secret && process.env.NODE_ENV !== 'production'
	if (!local && session?.role !== 'horizen') {
		return NextResponse.json({ error: 'Kun for Horizen' }, { status: 403 })
	}
	if (!process.env.SANITY_API_WRITE_TOKEN) {
		return NextResponse.json(
			{ error: 'Mangler SANITY_API_WRITE_TOKEN, så svaret kan ikke gemmes her' },
			{ status: 500 },
		)
	}

	let body: Record<string, unknown>
	try {
		body = (await request.json()) as Record<string, unknown>
	} catch {
		return NextResponse.json({ error: 'Ugyldig anmodning' }, { status: 400 })
	}
	const month = typeof body.month === 'string' ? body.month : ''
	if (!MONTH.test(month)) {
		return NextResponse.json({ error: 'Ukendt måned' }, { status: 400 })
	}
	const _id = `seo-scout.${month}`
	const by = session?.name || session?.email || 'Horizen'
	const now = new Date().toISOString()

	try {
		const exists = await writeClient.fetch<string | null>(`*[_id == $id][0]._id`, { id: _id })
		if (!exists) {
			return NextResponse.json({ error: 'Spejderens rapport findes ikke' }, { status: 404 })
		}

		if (body.action === 'log') {
			const key = typeof body.key === 'string' ? body.key : ''
			const decision = body.decision
			if (!KEY.test(key) || (decision !== 'godkendt' && decision !== 'afvist' && decision !== 'afventer')) {
				return NextResponse.json({ error: 'Ukendt forslag eller beslutning' }, { status: 400 })
			}
			const base = `logDrafts[_key=="${key}"]`
			const patch = writeClient.patch(_id).set({
				[`${base}.status`]: decision,
				[`${base}.decidedAt`]: decision === 'afventer' ? null : now,
				[`${base}.decidedBy`]: decision === 'afventer' ? null : by,
			})
			patch.unset([`${base}.hours`])
			await patch.commit()
		} else if (body.action === 'post-logs') {
			const doc = await writeClient.fetch<{ logDrafts?: { _key: string; status?: string }[] } | null>(
				`*[_id == $id][0]{ logDrafts[]{ _key, status } }`,
				{ id: _id },
			)
			const keys = (doc?.logDrafts ?? []).filter((l) => l.status === 'godkendt').map((l) => l._key)
			if (!keys.length) return NextResponse.json({ error: 'Ingen godkendte poster at tilføje' }, { status: 400 })
			const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen' }).format(new Date())
			const set: Record<string, unknown> = {}
			for (const k of keys) {
				set[`logDrafts[_key=="${k}"].status`] = 'tilfoejet'
				set[`logDrafts[_key=="${k}"].date`] = today
				set[`logDrafts[_key=="${k}"].postedAt`] = now
			}
			await writeClient.patch(_id).set(set).commit()
			return NextResponse.json({ ok: true, posted: keys.length, date: today })
		} else if (body.action === 'decide') {
			const res = await decideAction(_id, body, by, now)
			if (res) return res
		} else if (body.action === 'work') {
			const key = typeof body.key === 'string' ? body.key : ''
			const status = body.status
			if (!WORK_KEY.test(key) || (status !== 'ny' && status !== 'laest' && status !== 'loest')) {
				return NextResponse.json({ error: 'Ukendt punkt eller status' }, { status: 400 })
			}
			await writeClient
				.patch(_id)
				.setIfMissing({ work: [] })
				.unset([`work[_key=="${key}"]`])
				.append('work', [{ _key: key, _type: 'scoutWork', status, at: now, by }])
				.commit()
		} else if (body.action === 'insight') {
			const insight = typeof body.insight === 'string' ? body.insight.slice(0, MAX_TEXT) : ''
			await writeClient.patch(_id).setIfMissing({ message: {} }).set({ 'message.insight': insight }).commit()
		} else if (body.action === 'message') {
			const ready = body.ready === true
			await writeClient
				.patch(_id)
				.setIfMissing({ message: {} })
				.set({ 'message.status': ready ? 'klar' : 'kladde' })
				.commit()
		} else {
			return NextResponse.json({ error: 'Ukendt handling' }, { status: 400 })
		}
	} catch (err) {
		console.error('[seo-scout] kunne ikke gemme', err)
		return NextResponse.json({ error: 'Kunne ikke gemme' }, { status: 500 })
	}
	return NextResponse.json({ ok: true })
}

type ScoutChange = { _key?: string; docId?: string; field?: string; from?: string; to?: string; label?: string }
type ScoutAction = {
	_key: string
	title?: string
	where?: 'sanity' | 'kode' | 'andreas'
	changes?: ScoutChange[]
	logTitle?: string
	logText?: string
	decision?: string
	appliedAt?: string
}
const DOC_ID = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,127}$/
const FIELD = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*){0,3}$/
const DECISIONS = ['godkendt', 'afvist', 'ret', 'afventer'] as const

/** Værdien på en simpel sti som "metadata.title" (ingen arrays). */
function valueAt(doc: unknown, field: string): unknown {
	return field.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), doc)
}
const same = (a: unknown, b: unknown) => String(a ?? '').trim() === String(b ?? '').trim()

/** Andreas' svar på én handling. Returnerer et svar ved fejl, ellers null (= ok). */
async function decideAction(_id: string, body: Record<string, unknown>, by: string, now: string) {
	const key = typeof body.key === 'string' ? body.key : ''
	const decision = body.decision as (typeof DECISIONS)[number]
	const comment = typeof body.comment === 'string' ? body.comment.trim().slice(0, MAX_TEXT) : ''
	if (!KEY.test(key) || !DECISIONS.includes(decision)) {
		return NextResponse.json({ error: 'Ukendt handling eller beslutning' }, { status: 400 })
	}
	if (decision === 'ret' && !comment) {
		return NextResponse.json({ error: 'Skriv, hvad holdet skal rette' }, { status: 400 })
	}
	const doc = await writeClient.fetch<{ actions?: ScoutAction[] } | null>(`*[_id == $id][0]{ actions }`, { id: _id })
	const action = (doc?.actions ?? []).find((a) => a._key === key)
	if (!action) return NextResponse.json({ error: 'Handlingen findes ikke i rapporten' }, { status: 404 })
	if (action.appliedAt) {
		return NextResponse.json({ error: 'Den er allerede udgivet. Ret den i Studio, hvis den skal ændres.' }, { status: 409 })
	}

	const base = `actions[_key=="${key}"]`
	const tx = writeClient.transaction()
	const report = writeClient
		.patch(_id)
		.set({
			[`${base}.decision`]: decision,
			[`${base}.comment`]: comment || null,
			[`${base}.decidedAt`]: decision === 'afventer' ? null : now,
			[`${base}.decidedBy`]: decision === 'afventer' ? null : by,
		})
		.setIfMissing({ work: [] })
		.unset([`work[_key=="a:${key}"]`])

	let logPatch: ReturnType<typeof writeClient.patch> | null = null
	const changes = (action.changes ?? []).filter((c) => c.docId && c.field)
	const publishNow = decision === 'godkendt' && action.where === 'sanity' && changes.length > 0

	if (publishNow) {
		// Tjek hver ændring, før noget udgives: samme værdi som holdet så, og ingen kladde.
		for (const c of changes) {
			if (!DOC_ID.test(c.docId!) || c.docId!.startsWith('drafts.') || c.docId!.startsWith('versions.') || c.docId!.startsWith('seo') || !FIELD.test(c.field!)) {
				return NextResponse.json({ error: `Ugyldig ændring (${c.label || c.field})` }, { status: 400 })
			}
		}
		const ids = [...new Set(changes.map((c) => c.docId!))]
		const docs = await writeClient.fetch<Record<string, unknown>[]>(`*[_id in $ids]`, { ids })
		const drafts = await writeClient.fetch<string[]>(`*[_id in $ids]._id`, { ids: ids.map((i) => `drafts.${i}`) })
		if (drafts.length) {
			return NextResponse.json(
				{ error: 'Siden har en kladde i Studio. Udgiv eller kassér den først, så holdets ændring ikke overskrives.' },
				{ status: 409 },
			)
		}
		const sets = new Map<string, Record<string, unknown>>()
		for (const c of changes) {
			const d = docs.find((x) => x._id === c.docId)
			if (!d) return NextResponse.json({ error: `Dokumentet ${c.docId} findes ikke` }, { status: 404 })
			if (!same(valueAt(d, c.field!), c.from)) {
				return NextResponse.json(
					{ error: `${c.label || c.field} er ændret, siden holdet så den. Tjek siden, og bed holdet om at rette forslaget.` },
					{ status: 409 },
				)
			}
			sets.set(c.docId!, { ...(sets.get(c.docId!) ?? {}), [c.field!]: c.to ?? '' })
		}
		for (const [id, set] of sets) tx.patch(writeClient.patch(id).set(set))
		report.set({ [`${base}.appliedAt`]: now })
		report.append('work', [{ _key: `a:${key}`, _type: 'scoutWork', status: 'loest', at: now, by }])
		if (action.logTitle && action.logText) {
			const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen' }).format(new Date())
			// Egen patch: en patch kan kun have én append, og work-posten ovenfor skal også med.
			logPatch = writeClient.patch(_id).setIfMissing({ logDrafts: [] }).append('logDrafts', [
				{
					_key: `act-${key}`.slice(0, 64),
					_type: 'scoutLogDraft',
					date: today,
					title: action.logTitle,
					description: action.logText,
					kind: 'seo',
					status: 'tilfoejet',
					decidedAt: now,
					decidedBy: by,
					postedAt: now,
				},
			])
		}
	} else if (decision === 'godkendt') {
		// Kode eller noget, kun Andreas kan: Claude må løse den sammen med ham.
		report.append('work', [{ _key: `a:${key}`, _type: 'scoutWork', status: 'laest', at: now, by }])
	} else if (decision === 'afvist') {
		report.append('work', [{ _key: `a:${key}`, _type: 'scoutWork', status: 'loest', at: now, by }])
	}
	tx.patch(report)
	if (logPatch) tx.patch(logPatch)
	await tx.commit()
	return null
}
