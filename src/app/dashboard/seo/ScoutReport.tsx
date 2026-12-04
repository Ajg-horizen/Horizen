'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { accent } from './_tokens'
import { STATUS_META } from './statusMeta'

/** Navnet, agenten skriver i doneBy, når den sætter et flueben i tjeklisten. */
export const SCOUT_NAME = 'SEO-spejderen'

// Trinnummeret i en logposts titel ("Månedens gennemgang, trin 4: …"). Poster uden trin
// kommer sidst. Samme regel som i page.tsx (en server-fil kan ikke kalde denne).
const trinNo = (t: string) => Number(/trin\s+(\d+)/i.exec(t)?.[1] ?? 999)

/** Releases i Studio (Horizens Studio har to arbejdsområder; rettelserne laves mod det live (production)). */
const STUDIO_RELEASES = '/admin/production/releases'

export type ScoutStep = { stepId: string; status: 'klaret' | 'forberedt' | 'dig'; note?: string }
export type ScoutLogDraft = {
	_key: string
	date: string
	title: string
	description: string
	kind?: 'seo' | 'udvikling'
	/** godkendt = enig, men ikke i loggen endnu; tilfoejet = sendt til loggen samlet. */
	status?: 'afventer' | 'godkendt' | 'tilfoejet' | 'afvist'
}
/** En ændring i Sanity, som holdet har forberedt (Andreas 4/12-2026). */
export type ScoutChange = { _key: string; docId: string; path?: string; field: string; label?: string; from?: string; to?: string }
export type ActionDecision = 'afventer' | 'godkendt' | 'afvist' | 'ret'
/**
 * En af holdets handlinger. Forbered, godkend, udgiv (Andreas 4/12-2026): holdet
 * har gjort arbejdet på forhånd, men intet er live eller i aktivitetsloggen, før
 * Andreas trykker Godkend. Estimatet er kun til ham, aldrig på logposten.
 */
export type ScoutAction = {
	_key: string
	/**
	 * Opgavens faste navn, fx "forside-title" (Andreas 4/12-2026: én opgave, ét kort).
	 * Holdet genbruger det samme navn, når det finder den samme opgave igen, så
	 * dashboardet kan vise, hvornår den blev fundet første gang, og hvor længe den har stået.
	 */
	taskId?: string
	title: string
	why?: string
	inRelease?: boolean
	estimate?: number
	where?: 'sanity' | 'kode' | 'andreas'
	changes?: ScoutChange[]
	logTitle?: string
	logText?: string
	decision?: ActionDecision
	comment?: string
	decidedAt?: string
	appliedAt?: string
}
/** Status på et punkt i Andreas' arbejdsliste (Andreas 27/11-2026). */
export type WorkStatus = 'ny' | 'laest' | 'loest'
export type ScoutReportData = {
	month: string
	dataMonth?: string
	createdAt?: string
	summary?: string
	steps?: ScoutStep[]
	actions?: ScoutAction[]
	/**
	 * Bruges ikke længere (Andreas 4/12-2026): listen viser kun den aktuelle måned,
	 * og intet overføres. Ældre rapporter kan stadig have feltet.
	 */
	carriedOver?: { _key: string; title: string; why?: string; fromMonth?: string }[]
	/** Andreas' status pr. punkt: _key er "a:<handling>", "s:<trin>" eller "c:<overført>". */
	work?: { _key: string; status: WorkStatus; at?: string }[]
	releaseId?: string
	releaseTitle?: string
	releaseCount?: number
	logDrafts?: ScoutLogDraft[]
	message?: { heading?: string; intro?: string; insight?: string; status?: 'kladde' | 'klar' }
}

export const SCOUT_STEP_LABEL: Record<ScoutStep['status'], string> = {
	klaret: 'Klaret af SEO-spejderen',
	forberedt: 'Forberedt til dig',
	dig: 'Kun dig',
}

const card = 'border-foreground/[0.08] rounded-2xl border bg-white p-5 md:p-6'
const eyebrow = 'text-foreground/55 text-[11px] font-medium tracking-[0.14em] uppercase'

const MONTHS = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december']
const monthName = (m?: string) => (m ? MONTHS[Number(m.slice(5, 7)) - 1] ?? m : '')

/** "3. dec. 2026" */
const dateLabel = (iso?: string) =>
	iso
		? new Date(iso).toLocaleDateString('da-DK', { timeZone: 'Europe/Copenhagen', day: 'numeric', month: 'short', year: 'numeric' })
		: ''
const monthNo = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1
const monthKey = (n: number) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`

/**
 * Hvornår en opgave blev fundet første gang, og hvor mange måneder i træk den er
 * fundet (Andreas 4/12-2026). Bygger på opgavens faste navn (taskId) i de
 * tidligere rapporter; uden navn er den ny i denne måned.
 */
function taskAge(taskId: string | undefined, report: ScoutReportData, history: ScoutReportData[]) {
	const seen = taskId ? history.filter((r) => (r.actions ?? []).some((a) => a.taskId === taskId)) : []
	const months = new Set(seen.map((r) => r.month))
	let streak = 1
	for (let n = monthNo(report.month) - 1; months.has(monthKey(n)); n--) streak++
	const earliest = [...seen].sort((a, b) => a.month.localeCompare(b.month))[0]
	return { first: earliest?.createdAt ?? report.createdAt, firstMonth: earliest?.month ?? report.month, streak, again: seen.length > 0 }
}

async function post(body: Record<string, unknown>) {
	const res = await fetch('/api/seo-scout', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body),
	})
	if (!res.ok) {
		const j = (await res.json().catch(() => ({}))) as { error?: string }
		throw new Error(j.error || 'Kunne ikke gemme')
	}
}

type WorkItem = {
	key: string
	kind: string
	title: string
	text?: string
	tag?: string
	action?: ScoutAction
	/** Første gang fundet (ISO); firstMonth bruges til sorteringen, nyeste øverst. */
	first?: string
	firstMonth: string
	streak: number
	again: boolean
}

/** "1,5 t" */
const hoursLabel = (h: number) => `${h.toLocaleString('da-DK', { maximumFractionDigits: 1 })} t`

/**
 * SEO-spejderens månedsrapport (Andreas 27/11-2026), kun under Kun Horizen →
 * Månedens gennemgang. Rapporten er FORARBEJDE til Andreas' og Claudes fælles
 * gennemgang, ikke en ny arbejdsgang: knappen "Start gennemgangen med Claude"
 * kopierer en besked, han sætter ind i en samtale, og så tager de tjeklisten
 * punkt for punkt som altid. Punkter, de har løst, markerer Claude som løst
 * (work: loest). Listen viser kun den aktuelle måned, og intet overføres
 * (Andreas 4/12-2026): findes en fejl stadig, finder holdet den igen, og kortet
 * viser, hvor længe den har stået. Tidligere måneder ligger i ScoutArchive. Intet herfra går til
 * kunden eller til Vores opgaver. Nederst forslag til aktivitetsloggen
 * (Godkend/Afvis, aldrig timer pr. post) og evt. rettelser i Studio.
 */
export default function ScoutReport({
	report,
	monthLabel,
	dataMonthLabel,
	stepTitles,
	clientName,
	retainerHours = 0,
	history = [],
}: {
	report: ScoutReportData
	/** Tidligere måneders rapporter, så en opgave kan vise, hvor længe den har stået. */
	history?: ScoutReportData[]
	monthLabel: string
	dataMonthLabel?: string
	/** Trinenes navne fra tjeklisten, nøglet på stepId. */
	stepTitles: Record<string, string>
	/** Kundens navn (brand.client), bruges i beskeden til Claude. */
	clientName: string
	/** Månedens timeramme (retainerFor); 0 = ingen timeaftale. */
	retainerHours?: number
}) {
	const [logs, setLogs] = useState<ScoutLogDraft[]>(report.logDrafts ?? [])
	const [actions, setActions] = useState<ScoutAction[]>(report.actions ?? [])
	const [workState, setWorkState] = useState(report.work ?? [])
	const work: Record<string, WorkStatus> = Object.fromEntries(workState.map((w) => [w._key, w.status]))
	const [copied, setCopied] = useState<string | null>(null)
	const [busy, setBusy] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)

	const steps = report.steps ?? []
	// Kun denne måned, intet overført (Andreas 4/12-2026). Handlingerne først, så
	// trinene; inden for hver gruppe det nyeste fund øverst.
	const actionItems: WorkItem[] = actions.map((a) => ({
		key: `a:${a._key}`,
		kind: 'Handling',
		title: a.title,
		text: a.why,
		tag: a.inRelease ? 'Ligger klar som rettelse i Studio' : undefined,
		action: a,
		...taskAge(a.taskId, report, history),
	}))
	const stepItems: WorkItem[] = steps
		.filter((s) => s.status !== 'klaret')
		.map((s) => ({
			key: `s:${s.stepId}`,
			kind: SCOUT_STEP_LABEL[s.status],
			title: stepTitles[s.stepId] ?? s.stepId,
			text: s.note,
			first: report.createdAt,
			firstMonth: report.month,
			streak: 1,
			again: false,
		}))
	const newestFirst = (a: WorkItem, b: WorkItem) => b.firstMonth.localeCompare(a.firstMonth)
	const items: WorkItem[] = [...actionItems.sort(newestFirst), ...stepItems]
	const workAt: Record<string, string | undefined> = Object.fromEntries(workState.map((w) => [w._key, w.at]))
	const statusOf = (k: string): WorkStatus => work[k] ?? 'ny'
	// Holdets estimat for det, der ikke er afvist, mod kundens retainer (Andreas 4/12-2026).
	const estimated = actions.filter((a) => a.decision !== 'afvist').reduce((n, a) => n + (a.estimate ?? 0), 0)
	const approvedHours = actions.filter((a) => a.decision === 'godkendt').reduce((n, a) => n + (a.estimate ?? 0), 0)
	const open = items.filter((i) => statusOf(i.key) !== 'loest')
	const solved = items.length - open.length
	const pendingLogs = logs.filter((l) => (l.status ?? 'afventer') === 'afventer').length
	// Datoen for gennemgangen står tydeligt øverst (Andreas 27/11-2026), så det er
	// til at se, om det er denne måneds rapport. En ny måned giver et nyt dokument.
	const created = report.createdAt
		? new Date(report.createdAt).toLocaleDateString('da-DK', {
				timeZone: 'Europe/Copenhagen',
				day: 'numeric',
				month: 'long',
				year: 'numeric',
			})
		: null

	// Beskeden, Andreas sætter ind i en ny samtale med Claude (Andreas 27/11-2026):
	// så tager de gennemgangen sammen ud fra spejderens fund, som han plejer.
	const startPrompt = `Tag månedens gennemgang for ${clientName} ud fra SEO-spejderens rapport (seo-scout.${report.month}${created ? `, lavet ${created}` : ''}). Gå tjeklisten igennem med mig punkt for punkt, og skriv mine beslutninger ind i spejderens beslutningslog bagefter.`

	async function copyStart() {
		setError(null)
		try {
			await navigator.clipboard.writeText(startPrompt)
			setCopied('Kopieret. Sæt den ind i en ny samtale med Claude.')
		} catch {
			setCopied(null)
			setError('Kunne ikke kopiere. Markér teksten herunder og kopiér den selv.')
		}
	}

	// Alle godkendte poster sendes til aktivitetsloggen på én gang, når gennemgangen
	// er færdig, så de står i trin-rækkefølge, uanset hvilken rækkefølge de blev
	// godkendt i (Andreas 27/11-2026). "Godkend" alene poster intet.
	const router = useRouter()
	const approvedLogs = logs.filter((l) => l.status === 'godkendt').length
	// Tilføjede poster forsvinder herfra; de står i aktivitetsloggen (Andreas 4/12-2026),
	// så listen ikke vokser for hver gang.
	const shownLogs = logs.filter((l) => l.status !== 'tilfoejet').sort((a, b) => trinNo(a.title) - trinNo(b.title))
	async function postApproved() {
		if (busy || !approvedLogs) return
		const before = logs
		setBusy('post')
		setError(null)
		setLogs((ls) => ls.map((l) => (l.status === 'godkendt' ? { ...l, status: 'tilfoejet' } : l)))
		try {
			await post({ month: report.month, action: 'post-logs' })
			router.refresh() // så posterne står i aktivitetsloggen med det samme
		} catch (err) {
			setLogs(before)
			setError(err instanceof Error ? err.message : 'Kunne ikke tilføje til aktivitetsloggen')
		} finally {
			setBusy(null)
		}
	}

	async function decide(key: string, decision: 'godkendt' | 'afvist' | 'afventer') {
		if (busy) return
		const before = logs
		setBusy(key)
		setError(null)
		setLogs((ls) => ls.map((l) => (l._key === key ? { ...l, status: decision } : l)))
		try {
			await post({ month: report.month, action: 'log', key, decision })
		} catch (err) {
			setLogs(before)
			setError(err instanceof Error ? err.message : 'Kunne ikke gemme')
		} finally {
			setBusy(null)
		}
	}

	const info = { bg: 'var(--st-info-bg)', text: 'var(--st-info-text)', dot: 'var(--st-info-dot)', border: 'var(--st-info-border)' }

	return (
		<section aria-labelledby="scout-heading" className="space-y-4">
			{/* Overblik */}
			<div className={card} style={{ borderColor: accent, boxShadow: `0 0 0 1px ${accent}` }}>
				<div className="flex flex-wrap items-baseline justify-between gap-3">
					<span className={eyebrow}>SEO-spejderen · Rapport for {monthLabel.toLowerCase()}</span>
					{dataMonthLabel && <span className="text-muted text-xs">Tallene er fra {dataMonthLabel.toLowerCase()}</span>}
				</div>
				<h3 id="scout-heading" className="text-foreground mt-2 text-lg font-medium tracking-[-0.01em]">
					{created ? `Gennemgang fra ${created}` : 'Gennemgangen er klar til dig'}
				</h3>
				{report.summary && (
					<p className="text-foreground/80 mt-3 text-sm leading-relaxed whitespace-pre-line">{report.summary}</p>
				)}
				<div className="mt-4 flex flex-wrap gap-2 text-xs">
					{open.length > 0 && <Pill color={info}>{open.length} fund at gennemgå</Pill>}
					{solved > 0 && <Pill color={STATUS_META.done}>{solved} løst</Pill>}
					{pendingLogs > 0 && <Pill color={STATUS_META.partial}>{pendingLogs} logforslag venter</Pill>}
					{estimated > 0 && (
						<Pill color={retainerHours && estimated > retainerHours ? STATUS_META.missing : STATUS_META.partial}>
							Holdet vurderer ca. {hoursLabel(estimated)}
							{retainerHours ? ` af ${hoursLabel(retainerHours)} i retaineren` : ''}
							{approvedHours > 0 ? ` · ${hoursLabel(approvedHours)} godkendt` : ''}
						</Pill>
					)}
				</div>
				<div className="mt-5 flex flex-wrap items-center gap-3">
					<button
						type="button"
						onClick={copyStart}
						className="rounded-full px-5 py-2 text-sm font-medium"
						style={{ backgroundColor: info.dot, color: '#fff' }}
					>
						Start gennemgangen med Claude
					</button>
					<span className="text-muted text-sm">
						{copied ?? 'Kopierer en besked, du sætter ind i en ny samtale. Så tager I tjeklisten sammen, som du plejer.'}
					</span>
				</div>
				{error && <p className="text-muted mt-2 text-xs select-all">{startPrompt}</p>}
				{error && (
					<p className="mt-3 text-sm" style={{ color: STATUS_META.missing.text }}>
						{error}
					</p>
				)}
			</div>

			{/* Arbejdslisten */}
			{items.length > 0 && (
				<div className={card}>
					<span className={eyebrow}>Det fandt spejderen i {monthName(report.month)}</span>
					<p className="text-muted mt-2 text-sm leading-relaxed">
						Kun det, holdet har fundet denne måned, med det nyeste øverst. Det, I ikke når, bliver ikke flyttet med til næste måned. Findes det stadig, finder holdet det igen, og så står der, hvor længe det har stået. Intet herfra går til kunden.
					</p>
					<ul className="mt-4 space-y-3">
						{items.map((it) => {
							const st = statusOf(it.key)
							const isDone = st === 'loest'
							const isNew = !isDone
							return (
								<li
									key={it.key}
									className="rounded-xl border p-4"
									style={
										isNew
											? { backgroundColor: info.bg, borderColor: info.border }
											: isDone
												? { opacity: 0.6, borderColor: 'color-mix(in srgb, var(--color-foreground) 8%, transparent)' }
												: { borderColor: 'color-mix(in srgb, var(--color-foreground) 8%, transparent)' }
									}
								>
									<div className="flex flex-wrap items-center gap-2">
										<span className="text-[11px] font-medium tracking-[0.1em] uppercase" style={{ color: isNew ? info.text : undefined }}>
											{it.kind}
										</span>
										{it.tag && <Pill color={STATUS_META.done}>{it.tag}</Pill>}
										{it.streak > 1 && <Pill color={STATUS_META.missing}>Set {it.streak} måneder i træk</Pill>}
										{isDone && <Pill color={STATUS_META.done}>Løst</Pill>}
										<span className="text-muted ml-auto text-xs tabular-nums">
											{[
												it.again ? `Fundet første gang ${dateLabel(it.first)}` : `Fundet ${dateLabel(it.first)}`,
												it.action?.decidedAt && it.action.decision !== 'afventer' ? `besluttet ${dateLabel(it.action.decidedAt)}` : '',
												isDone && workAt[it.key] ? `løst ${dateLabel(workAt[it.key])}` : '',
											]
												.filter(Boolean)
												.join(' · ')}
										</span>
									</div>
									<p className="text-foreground mt-1.5 text-[15px] font-medium leading-snug">{it.title}</p>
									{it.text && <p className="text-foreground/85 mt-1.5 text-sm leading-relaxed whitespace-pre-line">{it.text}</p>}
									{it.action && (
										<ActionDecide
											action={it.action}
											month={report.month}
											onSaved={(a, w) => {
												setActions((as) => as.map((x) => (x._key === a._key ? a : x)))
												setWorkState((ws) => [...ws.filter((x) => x._key !== `a:${a._key}`), ...(w ? [{ _key: `a:${a._key}`, status: w }] : [])])
												if (a.appliedAt) router.refresh() // logposten står i aktivitetsloggen med det samme
											}}
										/>
									)}
								</li>
							)
						})}
					</ul>
				</div>
			)}

			{/* Rettelser i Studio */}
			{report.releaseId && (
				<div className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
					<span>
						<span className="text-foreground font-medium">
							{report.releaseCount ?? 0} {report.releaseCount === 1 ? 'rettelse ligger' : 'rettelser ligger'} klar
						</span>
						<span className="text-muted block">
							I releasen “{report.releaseTitle || 'SEO-spejderen'}”. Intet er live, før du publicerer. Du kan rette eller fjerne den enkelte ændring.
						</span>
					</span>
					<a
						href={STUDIO_RELEASES}
						target="_blank"
						rel="noopener"
						className="border-foreground/15 text-foreground rounded-full border px-4 py-2 text-sm font-medium hover:opacity-80"
					>
						Se rettelserne i Studio
					</a>
				</div>
			)}

			{/* Forslag til aktivitetsloggen */}
			{shownLogs.length > 0 && (
				<div className={card}>
					<span className={eyebrow}>Forslag til aktivitetsloggen</span>
					<p className="text-muted mt-2 text-sm leading-relaxed">
						Godkend dem, du er enig i, i den rækkefølge du vil. Intet kommer i aktivitetsloggen, før du trykker <strong className="text-foreground font-medium">Tilføj til aktivitetsloggen</strong>; så kommer alle de godkendte samlet og altid i trin-rækkefølge. Kunden ser kun dem. Aldrig timer pr. post.
					</p>
					{approvedLogs > 0 && (
						<div className="mt-4 flex flex-wrap items-center gap-3">
							<button
								type="button"
								disabled={busy === 'post'}
								onClick={postApproved}
								className="rounded-full px-5 py-2 text-sm font-medium"
								style={{ backgroundColor: STATUS_META.done.dot, color: 'var(--color-background)' }}
							>
								Tilføj {approvedLogs} {approvedLogs === 1 ? 'godkendt post' : 'godkendte poster'} til aktivitetsloggen
							</button>
							<span className="text-muted text-sm">Tryk, når I er færdige med gennemgangen.</span>
						</div>
					)}
					<ul className="mt-4 space-y-3">
						{shownLogs.map((l) => {
							const status = l.status ?? 'afventer'
							const waiting = status === 'afventer'
							return (
								<li
									key={l._key}
									className="rounded-xl border p-4"
									style={
										waiting
											? { backgroundColor: info.bg, borderColor: info.border }
											: { borderColor: 'color-mix(in srgb, var(--color-foreground) 8%, transparent)' }
									}
								>
									<div className="flex flex-wrap items-baseline justify-between gap-2">
										<span className="text-foreground text-[15px] font-medium">{l.title}</span>
										<span className="text-muted text-xs tabular-nums">{l.date}</span>
									</div>
									<p className="text-foreground/85 mt-1.5 text-sm leading-relaxed whitespace-pre-line">
										{l.description.replace(/\*\*|\+\+/g, '')}
									</p>
									{waiting ? (
										<div className="mt-3 flex flex-wrap items-center gap-2">
											<button
												type="button"
												disabled={busy === l._key}
												onClick={() => decide(l._key, 'godkendt')}
												className="rounded-full px-4 py-1.5 text-sm font-medium"
												style={{ backgroundColor: STATUS_META.done.dot, color: 'var(--color-background)' }}
											>
												Godkend
											</button>
											<button
												type="button"
												disabled={busy === l._key}
												onClick={() => decide(l._key, 'afvist')}
												className="border-foreground/15 text-foreground rounded-full border bg-white px-4 py-1.5 text-sm"
											>
												Afvis
											</button>
										</div>
									) : (
										<div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
											<Pill
												color={
													status === 'tilfoejet' ? STATUS_META.done : status === 'godkendt' ? STATUS_META.partial : STATUS_META.missing
												}
											>
												{status === 'tilfoejet'
													? 'Tilføjet til aktivitetsloggen'
													: status === 'godkendt'
														? 'Godkendt · ikke tilføjet endnu'
														: 'Afvist'}
											</Pill>
											{status !== 'tilfoejet' && (
												<button
													type="button"
													disabled={busy === l._key}
													onClick={() => decide(l._key, 'afventer')}
													className="text-muted underline underline-offset-2"
												>
													Fortryd
												</button>
											)}
										</div>
									)}
								</li>
							)
						})}
					</ul>
				</div>
			)}
		</section>
	)
}

function Pill({ color, children }: { color: { bg: string; text: string }; children: React.ReactNode }) {
	return (
		<span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ backgroundColor: color.bg, color: color.text }}>
			{children}
		</span>
	)
}

const WHERE_LABEL: Record<NonNullable<ScoutAction['where']>, string> = {
	sanity: 'Klar til at udgive i Sanity',
	kode: 'Rettes i koden, med Claude',
	andreas: 'Kun dig',
}

/**
 * Godkend, Nej eller Ret på én af holdets handlinger (Andreas 4/12-2026).
 * Godkend på en Sanity-handling udgiver ændringerne og skriver logposten med
 * det samme; på en kode-handling betyder det "Claude må løse den". Intet går
 * live eller i aktivitetsloggen før Godkend. Estimatet er kun til Andreas.
 */
function ActionDecide({
	action,
	month,
	onSaved,
}: {
	action: ScoutAction
	month: string
	onSaved: (a: ScoutAction, work: WorkStatus | null) => void
}) {
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [editing, setEditing] = useState(false)
	const [comment, setComment] = useState(action.comment ?? '')
	const decision = action.decision ?? 'afventer'
	const changes = action.changes ?? []
	const live = action.where === 'sanity' && changes.length > 0
	const hasNew = action.estimate != null || action.where || changes.length > 0 || action.logText
	if (!hasNew) return null

	async function decide(next: ActionDecision) {
		if (busy) return
		setBusy(true)
		setError(null)
		try {
			await post({ month, action: 'decide', key: action._key, decision: next, comment: next === 'ret' ? comment : undefined })
			const applied = next === 'godkendt' && live
			onSaved(
				{ ...action, decision: next, comment: next === 'ret' ? comment : undefined, appliedAt: applied ? new Date().toISOString() : undefined },
				next === 'afventer' || next === 'ret' ? null : next === 'godkendt' && !live ? 'laest' : 'loest',
			)
			setEditing(false)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Kunne ikke gemme')
		} finally {
			setBusy(false)
		}
	}

	const muted = 'color-mix(in srgb, var(--color-foreground) 8%, transparent)'
	return (
		<div className="mt-3 space-y-3">
			<div className="flex flex-wrap gap-2 text-xs">
				{action.estimate != null && <Pill color={STATUS_META.partial}>Holdet vurderer ca. {hoursLabel(action.estimate)}</Pill>}
				{action.where && <Pill color={{ bg: 'var(--color-background)', text: 'var(--color-foreground)' }}>{WHERE_LABEL[action.where]}</Pill>}
			</div>

			{changes.length > 0 && (
				<ul className="space-y-2">
					{changes.map((c) => (
						<li key={c._key} className="rounded-lg border bg-white p-3 text-sm" style={{ borderColor: muted }}>
							<span className="text-muted text-xs">
								{c.label || c.field}
								{c.path ? ` · ${c.path}` : ''}
							</span>
							<p className="text-muted mt-1 line-through decoration-1">{c.from || '(tom)'}</p>
							<p className="text-foreground mt-0.5 font-medium">{c.to}</p>
							{c.to && <span className="text-muted text-xs tabular-nums">{c.to.length} tegn</span>}
						</li>
					))}
				</ul>
			)}

			{action.logText && (
				<div className="rounded-lg border bg-white p-3 text-sm" style={{ borderColor: muted }}>
					<span className="text-muted text-xs">Til aktivitetsloggen{live ? ', når du godkender' : ', når den er løst'}</span>
					{action.logTitle && <p className="text-foreground mt-1 font-medium">{action.logTitle}</p>}
					<p className="text-foreground/85 mt-0.5 leading-relaxed whitespace-pre-line">{action.logText.replace(/\*\*|\+\+/g, '')}</p>
				</div>
			)}

			{decision === 'afventer' && !editing && (
				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						disabled={busy}
						onClick={() => decide('godkendt')}
						className="rounded-full px-4 py-1.5 text-sm font-medium"
						style={{ backgroundColor: STATUS_META.done.dot, color: 'var(--color-background)' }}
					>
						{live ? 'Godkend og udgiv' : 'Godkend'}
					</button>
					<button
						type="button"
						disabled={busy}
						onClick={() => decide('afvist')}
						className="border-foreground/15 text-foreground rounded-full border bg-white px-4 py-1.5 text-sm"
					>
						Nej
					</button>
					<button
						type="button"
						disabled={busy}
						onClick={() => setEditing(true)}
						className="border-foreground/15 text-foreground rounded-full border bg-white px-4 py-1.5 text-sm"
					>
						Ret
					</button>
					<span className="text-muted text-xs">
						{live ? 'Udgives på sitet med det samme, og logposten skrives.' : 'Claude løser den sammen med dig.'}
					</span>
				</div>
			)}

			{editing && (
				<div className="space-y-2">
					<textarea
						value={comment}
						onChange={(e) => setComment(e.target.value)}
						rows={3}
						placeholder="Hvad skal holdet gøre anderledes?"
						className="border-foreground/15 w-full rounded-lg border bg-white p-3 text-sm"
					/>
					<div className="flex flex-wrap gap-2">
						<button
							type="button"
							disabled={busy || !comment.trim()}
							onClick={() => decide('ret')}
							className="rounded-full px-4 py-1.5 text-sm font-medium"
							style={{ backgroundColor: STATUS_META.partial.dot, color: 'var(--color-background)' }}
						>
							Send tilbage til holdet
						</button>
						<button type="button" onClick={() => setEditing(false)} className="text-muted text-sm underline underline-offset-2">
							Annullér
						</button>
					</div>
				</div>
			)}

			{decision !== 'afventer' && !editing && (
				<div className="flex flex-wrap items-center gap-3 text-sm">
					<Pill
						color={decision === 'godkendt' ? STATUS_META.done : decision === 'ret' ? STATUS_META.partial : STATUS_META.missing}
					>
						{decision === 'godkendt'
							? action.appliedAt
								? 'Godkendt · udgivet og skrevet i aktivitetsloggen'
								: 'Godkendt · Claude løser den med dig'
							: decision === 'ret'
								? 'Sendt tilbage til holdet'
								: 'Afvist'}
					</Pill>
					{decision === 'ret' && action.comment && <span className="text-muted">“{action.comment}”</span>}
					{!action.appliedAt && (
						<button type="button" disabled={busy} onClick={() => decide('afventer')} className="text-muted underline underline-offset-2">
							Fortryd
						</button>
					)}
				</div>
			)}

			{error && (
				<p className="text-sm" style={{ color: STATUS_META.missing.text }}>
					{error}
				</p>
			)}
		</div>
	)
}

const DECISION_LABEL: Record<Exclude<ActionDecision, 'afventer'>, string> = {
	godkendt: 'Godkendt',
	afvist: 'Nej tak',
	ret: 'Sendt tilbage til holdet',
}

/**
 * Arkivet: tidligere måneders gennemgange (Andreas 4/12-2026). En dagbog over det,
 * der faktisk skete (beslutninger, løste punkter, poster i aktivitetsloggen), ikke
 * en opgaveliste. Det uløste står aldrig her: findes det stadig, har holdet fundet
 * det igen i en nyere måned, så den samme opgave aldrig ligger her flere gange.
 * Lukket fra start, nyeste måned øverst.
 */
export function ScoutArchive({ reports, stepTitles }: { reports: ScoutReportData[]; stepTitles: Record<string, string> }) {
	if (!reports.length) return null
	const sorted = [...reports].sort((a, b) => b.month.localeCompare(a.month))
	return (
		<section aria-labelledby="scout-archive" className={card}>
			<span id="scout-archive" className={eyebrow}>
				Arkiv · tidligere gennemgange
			</span>
			<p className="text-muted mt-2 text-sm leading-relaxed">
				Det, der skete i de tidligere måneder: dine beslutninger, det, der blev løst, og posterne i aktivitetsloggen. Det uløste er ikke med. Findes det stadig, har holdet fundet det igen, og så står det i den nyeste måned.
			</p>
			<div className="mt-4 space-y-2">
				{sorted.map((r) => {
					const titleOf = (key: string) => {
						const id = key.slice(2)
						if (key.startsWith('a:')) return r.actions?.find((a) => a._key === id)?.title
						if (key.startsWith('s:')) return stepTitles[id] ?? id
						return r.carriedOver?.find((c) => c._key === id)?.title
					}
					type Ev = { at?: string; title: string; what: string; kind: 'besluttet' | 'loest' | 'log' }
					const events: Ev[] = [
						...(r.actions ?? [])
							.filter((a) => a.decision && a.decision !== 'afventer')
							.map((a): Ev => ({ at: a.decidedAt, title: a.title, what: DECISION_LABEL[a.decision as Exclude<ActionDecision, 'afventer'>], kind: 'besluttet' })),
						...(r.work ?? [])
							.filter((w) => w.status === 'loest')
							.map((w): Ev => ({ at: w.at, title: titleOf(w._key) ?? 'Punkt', what: 'Løst', kind: 'loest' })),
						...(r.logDrafts ?? [])
							.filter((l) => l.status === 'tilfoejet')
							.map((l): Ev => ({ at: l.date, title: l.title, what: 'I aktivitetsloggen', kind: 'log' })),
					].sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''))
					const count = (k: Ev['kind']) => events.filter((e) => e.kind === k).length
					const counts = [
						count('besluttet') ? `${count('besluttet')} besluttet` : '',
						count('loest') ? `${count('loest')} løst` : '',
						count('log') ? `${count('log')} ${count('log') === 1 ? 'logpost' : 'logposter'}` : '',
					].filter(Boolean)
					return (
						<details key={r.month} className="border-foreground/[0.08] rounded-xl border">
							<summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2 px-4 py-3">
								<span className="text-foreground text-[15px] font-medium capitalize">
									{monthName(r.month)} {r.month.slice(0, 4)}
								</span>
								<span className="text-muted text-xs tabular-nums">
									{[r.createdAt ? `Gennemgang fra ${dateLabel(r.createdAt)}` : '', counts.join(' · ') || 'Intet besluttet'].filter(Boolean).join(' · ')}
								</span>
							</summary>
							<div className="px-4 pb-4">
								{r.summary && <p className="text-foreground/80 text-sm leading-relaxed whitespace-pre-line">{r.summary}</p>}
								{events.length > 0 ? (
									<ul className="mt-3 space-y-2">
										{events.map((e, i) => (
											<li key={i} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
												<span className="text-foreground">{e.title}</span>
												<span className="text-muted text-xs tabular-nums">
													{e.what}
													{e.at ? ` · ${dateLabel(e.at)}` : ''}
												</span>
											</li>
										))}
									</ul>
								) : (
									<p className="text-muted mt-3 text-sm">Der blev ikke besluttet eller løst noget fra denne gennemgang.</p>
								)}
							</div>
						</details>
					)
				})}
			</div>
		</section>
	)
}
