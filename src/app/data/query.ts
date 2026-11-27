import type {
  CellGroup,
  ChurchEvent,
  Member,
  MemberStatus,
  MinistryKey,
  Offering,
  OfferingBreakdown,
  OfferingType,
  PeriodSeries,
  Schedule,
} from './types'
import { OFFERING_TYPES } from './types'

// ---- Members ------------------------------------------------------------

export interface MemberFilters {
  query?: string
  status?: MemberStatus | ''
  ministry?: MinistryKey | ''
  cellGroupId?: number | null
}

export function filterMembers(list: Member[], f: MemberFilters): Member[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    )
  }
  if (f.status) out = out.filter((m) => m.status === f.status)
  if (f.ministry) out = out.filter((m) => m.ministry === f.ministry)
  if (f.cellGroupId != null) out = out.filter((m) => m.cellGroupId === f.cellGroupId)
  return out
}

export function membersByStatus(list: Member[], status: MemberStatus): Member[] {
  return list.filter((m) => m.status === status)
}

export function activeMembers(list: Member[]): Member[] {
  return list.filter((m) => m.status === 'membro' || m.status === 'congregado')
}

// ---- Cell groups --------------------------------------------------------

export interface CellFilters {
  query?: string
  region?: string
  day?: string
}

export function filterCells(list: CellGroup[], f: CellFilters): CellGroup[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (c) => c.name.toLowerCase().includes(q) || c.leader.toLowerCase().includes(q) || c.address.toLowerCase().includes(q)
    )
  }
  if (f.region) out = out.filter((c) => c.region === f.region)
  if (f.day) out = out.filter((c) => c.day === f.day)
  return out
}

export function cellRegions(list: CellGroup[]): string[] {
  return Array.from(new Set(list.map((c) => c.region)))
}

export function membersOfCell(members: Member[], cellId: number): Member[] {
  return members.filter((m) => m.cellGroupId === cellId)
}

// ---- Events -------------------------------------------------------------

export function upcomingEvents(list: ChurchEvent[], limit?: number): ChurchEvent[] {
  const now = Date.now()
  const out = list
    .filter((e) => new Date(e.date).getTime() >= now)
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
  return limit != null ? out.slice(0, limit) : out
}

export function pastEvents(list: ChurchEvent[]): ChurchEvent[] {
  const now = Date.now()
  return list
    .filter((e) => new Date(e.date).getTime() < now)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export function featuredEvents(list: ChurchEvent[]): ChurchEvent[] {
  return upcomingEvents(list).filter((e) => e.featured)
}

export function findEvent(list: ChurchEvent[], id: number): ChurchEvent | undefined {
  return list.find((e) => e.id === id)
}

// ---- Offerings ----------------------------------------------------------

export interface OfferingFilters {
  query?: string
  type?: OfferingType | ''
  period?: '30' | '90' | '365' | 'all' | ''
}

export function filterOfferings(list: Offering[], f: OfferingFilters): Offering[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((o) => o.memberName.toLowerCase().includes(q))
  }
  if (f.type) out = out.filter((o) => o.type === f.type)
  if (f.period && f.period !== 'all') {
    const days = Number(f.period)
    const cutoff = Date.now() - days * 86400000
    out = out.filter((o) => new Date(o.date).getTime() >= cutoff)
  }
  return out
}

/** Total amount per offering type, ordered, non-zero kept. */
export function offeringsByType(list: Offering[]): OfferingBreakdown[] {
  return OFFERING_TYPES.map((type) => ({
    type,
    amount: list.filter((o) => o.type === type).reduce((s, o) => s + o.amount, 0),
  })).filter((b) => b.amount > 0)
}

export function offeringsTotal(list: Offering[]): number {
  return list.reduce((s, o) => s + o.amount, 0)
}

export function recentOfferings(list: Offering[], limit = 5): Offering[] {
  return [...list].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, limit)
}

// ---- Schedules ----------------------------------------------------------

export interface ScheduleFilters {
  ministry?: MinistryKey | ''
  query?: string
}

export function filterSchedules(list: Schedule[], f: ScheduleFilters): Schedule[] {
  let out = list
  if (f.ministry) out = out.filter((s) => s.ministry === f.ministry)
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (s) => s.volunteerName.toLowerCase().includes(q) || s.eventTitle.toLowerCase().includes(q) || s.role.toLowerCase().includes(q)
    )
  }
  return [...out].sort((a, b) => +new Date(a.date) - +new Date(b.date))
}

// ---- Birthdays ----------------------------------------------------------

/** Members whose birthday falls within the next `days` window (incl. today). */
export function birthdaysThisMonth(list: Member[]): Member[] {
  const month = new Date().getMonth()
  return list
    .filter((m) => new Date(m.birthday).getMonth() === month)
    .sort((a, b) => new Date(a.birthday).getDate() - new Date(b.birthday).getDate())
}

// ---- Dashboard metrics --------------------------------------------------

export interface ChurchMetrics {
  activeMembers: number
  visitorsThisMonth: number
  avgAttendance: number
  monthOfferings: number
  activeCells: number
  birthdays: number
}

export function computeMetrics(
  members: Member[],
  events: ChurchEvent[],
  offerings: Offering[],
  cells: CellGroup[]
): ChurchMetrics {
  const monthCutoff = Date.now() - 30 * 86400000

  const visitorsThisMonth = members.filter(
    (m) => m.status === 'visitante' && new Date(m.since).getTime() >= monthCutoff
  ).length

  const past = pastEvents(events).filter((e) => e.type === 'culto' && e.attendance > 0)
  const avgAttendance = past.length
    ? Math.round(past.reduce((s, e) => s + e.attendance, 0) / past.length)
    : 0

  const monthOfferings = offerings
    .filter((o) => new Date(o.date).getTime() >= monthCutoff)
    .reduce((s, o) => s + o.amount, 0)

  return {
    activeMembers: activeMembers(members).length,
    visitorsThisMonth,
    avgAttendance,
    monthOfferings,
    activeCells: cells.length,
    birthdays: birthdaysThisMonth(members).length,
  }
}

/** Attendance + offerings period series for the dashboard charts. */
export function attendanceSeries(series: PeriodSeries) {
  return {
    categories: series.categories,
    attendance: series.attendance,
    offerings: series.offerings,
  }
}

// ---- Pagination ---------------------------------------------------------

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage
  return list.slice(start, start + perPage)
}

export function totalPages(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage))
}
