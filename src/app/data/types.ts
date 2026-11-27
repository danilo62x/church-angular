// ---- Domain types -------------------------------------------------------

/** Membership status used across members, tables and dashboard breakdowns. */
export type MemberStatus = 'membro' | 'visitante' | 'congregado'

export const MEMBER_STATUSES: MemberStatus[] = ['membro', 'visitante', 'congregado']

export const STATUS_META: Record<MemberStatus, { color: string }> = {
  membro: { color: '#465fff' },
  congregado: { color: '#12b76a' },
  visitante: { color: '#f79009' },
}

/** Ministry / serving area. Used by members, schedules and badges. */
export type MinistryKey =
  | 'louvor'
  | 'infantil'
  | 'diaconia'
  | 'intercessao'
  | 'midia'
  | 'recepcao'

export const MINISTRY_KEYS: MinistryKey[] = [
  'louvor',
  'infantil',
  'diaconia',
  'intercessao',
  'midia',
  'recepcao',
]

/** Icon + brand color per ministry, used by badges and charts. */
export const MINISTRY_META: Record<MinistryKey, { icon: string; color: string }> = {
  louvor: { icon: 'music', color: '#465fff' },
  infantil: { icon: 'heart', color: '#f79009' },
  diaconia: { icon: 'hand-heart', color: '#12b76a' },
  intercessao: { icon: 'book-open', color: '#7a5af8' },
  midia: { icon: 'activity', color: '#0ba5ec' },
  recepcao: { icon: 'users', color: '#f04438' },
}

export interface Member {
  id: number
  name: string
  email: string
  phone: string
  photo: string
  status: MemberStatus
  ministry: MinistryKey | null
  cellGroupId: number | null
  baptized: boolean
  since: string // ISO date — member since
  birthday: string // ISO date (year is arbitrary, month/day matter)
}

export type WeekDay = 'dom' | 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab'

export const WEEK_DAYS: WeekDay[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']

export interface CellGroup {
  id: number
  name: string
  leader: string
  day: WeekDay
  time: string // HH:mm
  region: string
  address: string
  memberCount: number
}

export type EventType = 'culto' | 'reuniao' | 'conferencia' | 'curso'

export const EVENT_TYPES: EventType[] = ['culto', 'reuniao', 'conferencia', 'curso']

export const EVENT_META: Record<EventType, { icon: string; color: string }> = {
  culto: { icon: 'church', color: '#465fff' },
  reuniao: { icon: 'users', color: '#12b76a' },
  conferencia: { icon: 'star', color: '#f79009' },
  curso: { icon: 'book-open', color: '#7a5af8' },
}

export interface ChurchEvent {
  id: number
  title: string
  type: EventType
  date: string // ISO date-time
  location: string
  attendance: number
  capacity: number
  description: string
  featured?: boolean
}

export interface Ministry {
  id: number
  key: MinistryKey
  leader: string
  members: number
  description: string
}

export type OfferingType = 'dizimo' | 'oferta' | 'missoes'
export type PaymentMethod = 'pix' | 'card' | 'cash' | 'transfer'

export const OFFERING_TYPES: OfferingType[] = ['dizimo', 'oferta', 'missoes']

export const OFFERING_META: Record<OfferingType, { color: string }> = {
  dizimo: { color: '#465fff' },
  oferta: { color: '#12b76a' },
  missoes: { color: '#f79009' },
}

export interface Offering {
  id: number
  memberId: number | null
  memberName: string
  type: OfferingType
  amount: number
  date: string // ISO date
  method: PaymentMethod
}

export interface Schedule {
  id: number
  ministry: MinistryKey
  role: string
  volunteerId: number | null
  volunteerName: string
  date: string // ISO date
  eventTitle: string
  confirmed: boolean
}

// ---- Dashboard / analytics ---------------------------------------------

export interface MinistryBreakdown {
  ministry: MinistryKey
  count: number
}

export interface OfferingBreakdown {
  type: OfferingType
  amount: number
}

export interface PeriodSeries {
  categories: string[]
  attendance: number[]
  offerings: number[]
}
