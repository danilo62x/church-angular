import { Injectable, effect, signal } from '@angular/core';
import { CELL_GROUPS, EVENTS, MEMBERS, MINISTRIES, OFFERINGS, SCHEDULES } from '../../data/mock';
import type { CellGroup, ChurchEvent, Member, Ministry, Offering, Schedule } from '../../data/types';
import type { MemberFilters, OfferingFilters, ScheduleFilters } from '../../data/query';

let seq = 5000;
const nextId = () => ++seq;

const STORAGE_KEY = 'ch-church';

const DEFAULT_MEMBER_FILTERS: MemberFilters = { query: '', status: '', ministry: '', cellGroupId: null };
const DEFAULT_OFFERING_FILTERS: OfferingFilters = { query: '', type: '', period: 'all' };
const DEFAULT_SCHEDULE_FILTERS: ScheduleFilters = { ministry: '', query: '' };

interface Persisted {
  members: Member[];
  cellGroups: CellGroup[];
  events: ChurchEvent[];
  ministries: Ministry[];
  offerings: Offering[];
  schedules: Schedule[];
  memberFilters: MemberFilters;
  offeringFilters: OfferingFilters;
  scheduleFilters: ScheduleFilters;
}

function load(): Persisted {
  const fallback: Persisted = {
    members: MEMBERS,
    cellGroups: CELL_GROUPS,
    events: EVENTS,
    ministries: MINISTRIES,
    offerings: OFFERINGS,
    schedules: SCHEDULES,
    memberFilters: DEFAULT_MEMBER_FILTERS,
    offeringFilters: DEFAULT_OFFERING_FILTERS,
    scheduleFilters: DEFAULT_SCHEDULE_FILTERS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class ChurchService {
  private initial = load();

  readonly members = signal<Member[]>(this.initial.members);
  readonly cellGroups = signal<CellGroup[]>(this.initial.cellGroups);
  readonly events = signal<ChurchEvent[]>(this.initial.events);
  readonly ministries = signal<Ministry[]>(this.initial.ministries);
  readonly offerings = signal<Offering[]>(this.initial.offerings);
  readonly schedules = signal<Schedule[]>(this.initial.schedules);

  // Persisted filters
  readonly memberFilters = signal<MemberFilters>(this.initial.memberFilters);
  readonly offeringFilters = signal<OfferingFilters>(this.initial.offeringFilters);
  readonly scheduleFilters = signal<ScheduleFilters>(this.initial.scheduleFilters);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            state: {
              members: this.members(),
              cellGroups: this.cellGroups(),
              events: this.events(),
              ministries: this.ministries(),
              offerings: this.offerings(),
              schedules: this.schedules(),
              memberFilters: this.memberFilters(),
              offeringFilters: this.offeringFilters(),
              scheduleFilters: this.scheduleFilters(),
            },
          })
        );
      } catch {}
    });
  }

  setMemberFilters(patch: Partial<MemberFilters>) {
    this.memberFilters.update((f) => ({ ...f, ...patch }));
  }
  setOfferingFilters(patch: Partial<OfferingFilters>) {
    this.offeringFilters.update((f) => ({ ...f, ...patch }));
  }
  setScheduleFilters(patch: Partial<ScheduleFilters>) {
    this.scheduleFilters.update((f) => ({ ...f, ...patch }));
  }
  resetMemberFilters() {
    this.memberFilters.set(DEFAULT_MEMBER_FILTERS);
  }
  resetOfferingFilters() {
    this.offeringFilters.set(DEFAULT_OFFERING_FILTERS);
  }
  resetScheduleFilters() {
    this.scheduleFilters.set(DEFAULT_SCHEDULE_FILTERS);
  }

  // Members
  addMember(m: Omit<Member, 'id'>): Member {
    const id = nextId();
    const member: Member = { ...m, id };
    this.members.update((arr) => [member, ...arr]);
    return member;
  }
  updateMember(id: number, patch: Partial<Member>) {
    this.members.update((arr) => arr.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }
  removeMember(id: number) {
    this.members.update((arr) => arr.filter((m) => m.id !== id));
  }

  // Events
  addEvent(e: Omit<ChurchEvent, 'id' | 'attendance'>): ChurchEvent {
    const id = nextId();
    const event: ChurchEvent = { ...e, id, attendance: 0 };
    this.events.update((arr) => [event, ...arr]);
    return event;
  }
  updateEvent(id: number, patch: Partial<ChurchEvent>) {
    this.events.update((arr) => arr.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }
  registerAttendance(id: number, count: number) {
    this.events.update((arr) => arr.map((e) => (e.id === id ? { ...e, attendance: count } : e)));
  }

  // Offerings
  addOffering(o: Omit<Offering, 'id'>): Offering {
    const id = nextId();
    const offering: Offering = { ...o, id };
    this.offerings.update((arr) => [offering, ...arr]);
    return offering;
  }

  // Schedules
  addSchedule(s: Omit<Schedule, 'id'>): Schedule {
    const id = nextId();
    const schedule: Schedule = { ...s, id };
    this.schedules.update((arr) => [schedule, ...arr]);
    return schedule;
  }
  toggleScheduleConfirmed(id: number) {
    this.schedules.update((arr) => arr.map((s) => (s.id === id ? { ...s, confirmed: !s.confirmed } : s)));
  }

  reset() {
    this.members.set(MEMBERS);
    this.cellGroups.set(CELL_GROUPS);
    this.events.set(EVENTS);
    this.ministries.set(MINISTRIES);
    this.offerings.set(OFFERINGS);
    this.schedules.set(SCHEDULES);
    this.memberFilters.set(DEFAULT_MEMBER_FILTERS);
    this.offeringFilters.set(DEFAULT_OFFERING_FILTERS);
    this.scheduleFilters.set(DEFAULT_SCHEDULE_FILTERS);
  }
}
