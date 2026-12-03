import type { KeywordMovement, MovementRow } from './keywordMovement'

/** Plads med én decimal og dansk komma. */
export const fmtPos = (n: number) => n.toFixed(1).replace('.', ',')

/** Slår en søgning op (små bogstaver, uden noter i parentes som "(lavt volumen)"). */
export function findMovement(movement: KeywordMovement | null | undefined, keyword: string): MovementRow | null {
	if (!movement) return null
	const k = keyword.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').toLowerCase().trim()
	return movement.rows[k] ?? null
}

/** "↑ 5,8" (grøn), "↓ 1,1" (rød) eller "ny" for en søgning, der først er dukket op nu. */
export function MovementBadge({ row, size = 'sm' }: { row: MovementRow; size?: 'sm' | 'xs' }) {
	const base = `inline-flex items-center rounded-full px-2 py-0.5 font-medium whitespace-nowrap ${size === 'xs' ? 'text-[10px]' : 'text-xs'}`
	if (row.change == null) {
		if (!row.now) return null
		return (
			<span className={base} style={{ backgroundColor: 'var(--st-partial-bg)', color: 'var(--st-partial-text)' }}>
				ny
			</span>
		)
	}
	if (Math.abs(row.change) < 0.5)
		return (
			<span className={base} style={{ backgroundColor: 'rgba(127,127,127,0.12)', color: 'var(--color-foreground)' }}>
				±0
			</span>
		)
	const up = row.change > 0
	return (
		<span
			className={base}
			style={{
				backgroundColor: up ? 'var(--st-done-bg)' : 'var(--st-missing-bg)',
				color: up ? 'var(--st-done-text)' : 'var(--st-missing-text)',
			}}
			title={`Plads ${fmtPos(row.before!.position)} → ${fmtPos(row.now!.position)}`}
		>
			{up ? '↑' : '↓'} {fmtPos(Math.abs(row.change))}
		</span>
	)
}

/** "30,1 → 24,3" + mærke. Tom streg, hvis søgningen ikke er set. */
export function MovementInline({ row }: { row: MovementRow | null }) {
	if (!row || !row.now) return <span style={{ opacity: 0.35 }}>–</span>
	return (
		<span className="inline-flex flex-wrap items-center gap-1.5 whitespace-nowrap">
			<span>
				{row.before ? `${fmtPos(row.before.position)} → ` : ''}
				<span className="font-medium">{fmtPos(row.now.position)}</span>
			</span>
			<MovementBadge row={row} size="xs" />
		</span>
	)
}
