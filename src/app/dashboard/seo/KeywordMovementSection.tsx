import type { KeywordMovement, MovementRow } from './keywordMovement'
import { MovementBadge, fmtPos } from './MovementBadge'

/**
 * Synlighed → SEO: de søgninger, der gik mest frem og tilbage mellem to
 * perioder (keywordMovement.ts). Søgninger på firmanavnet og søgninger med
 * under 10 visninger i alt er udeladt, så listen viser det, SEO-arbejdet flytter.
 */
const MIN_IMPRESSIONS = 10

function Table({ rows, movement }: { rows: MovementRow[]; movement: KeywordMovement }) {
	const th = 'px-4 py-3 text-xs font-medium tracking-[0.1em] text-muted uppercase'
	return (
		<div className="overflow-x-auto rounded-2xl border border-foreground/[0.08] bg-white">
			<table className="w-full min-w-[560px] text-sm">
				<thead>
					<tr className="border-b border-foreground/[0.08] text-left">
						<th className={th}>Søgning</th>
						<th className={`${th} text-right`}>Plads {movement.before.label}</th>
						<th className={`${th} text-right`}>Plads {movement.now.label}</th>
						<th className={`${th} text-right`}>Udvikling</th>
						<th className={`${th} text-right`}>Visninger før / nu</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r) => (
						<tr key={r.query} className="border-b border-foreground/[0.06] last:border-0">
							<td className="px-4 py-3 font-medium text-foreground">{r.query}</td>
							<td className="px-4 py-3 text-right text-foreground/60">{r.before ? fmtPos(r.before.position) : 'ny'}</td>
							<td className="px-4 py-3 text-right font-medium text-foreground">{r.now ? fmtPos(r.now.position) : '–'}</td>
							<td className="px-4 py-3 text-right">
								<MovementBadge row={r} />
							</td>
							<td className="px-4 py-3 text-right text-foreground/70">
								{(r.before?.impressions ?? 0).toLocaleString('da-DK')} / {(r.now?.impressions ?? 0).toLocaleString('da-DK')}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}

export default function KeywordMovementSection({ movement }: { movement: KeywordMovement }) {
	const all = Object.values(movement.rows).filter(
		(r) => !r.brand && (r.before?.impressions ?? 0) + (r.now?.impressions ?? 0) >= MIN_IMPRESSIONS,
	)
	// Sorteret efter visninger, så de søgninger, der betyder mest, står øverst
	const vis = (r: MovementRow) => (r.before?.impressions ?? 0) + (r.now?.impressions ?? 0)
	const up = all
		.filter((r) => r.change != null && r.change >= 1)
		.sort((a, b) => vis(b) - vis(a))
		.slice(0, 15)
	const down = all
		.filter((r) => r.change != null && r.change <= -1)
		.sort((a, b) => vis(b) - vis(a))
		.slice(0, 10)
	const fresh = all
		.filter((r) => !r.before && r.now)
		.sort((a, b) => b.now!.impressions - a.now!.impressions)
		.slice(0, 8)
	const sum = (k: 'before' | 'now') => all.reduce((s, r) => s + (r[k]?.impressions ?? 0), 0)

	return (
		<div className="space-y-8">
			<p className="text-sm leading-relaxed text-muted">
				Placering i Google pr. søgning, {movement.before.label} sammenlignet med {movement.now.label}. Lavere plads er
				bedre (plads 1-10 er side 1). Søgninger på firmanavnet og søgninger med under {MIN_IMPRESSIONS} visninger er
				udeladt, og de mest sete står øverst. Visninger på de viste søgninger i alt: {sum('before').toLocaleString('da-DK')} →{' '}
				{sum('now').toLocaleString('da-DK')}.
			</p>
			{up.length > 0 && (
				<div>
					<h4 className="mb-3 text-sm font-medium text-foreground">Gik frem ({up.length})</h4>
					<Table rows={up} movement={movement} />
				</div>
			)}
			{down.length > 0 && (
				<div>
					<h4 className="mb-3 text-sm font-medium text-foreground">Gik tilbage ({down.length})</h4>
					<Table rows={down} movement={movement} />
				</div>
			)}
			{fresh.length > 0 && (
				<div>
					<h4 className="mb-3 text-sm font-medium text-foreground">Nye søgninger, sitet bliver vist på</h4>
					<Table rows={fresh} movement={movement} />
				</div>
			)}
		</div>
	)
}
