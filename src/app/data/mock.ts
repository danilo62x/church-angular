import type {
  CellGroup,
  ChurchEvent,
  Member,
  Ministry,
  MinistryKey,
  Offering,
  OfferingType,
  PaymentMethod,
  PeriodSeries,
  Schedule,
  WeekDay,
} from './types'

// Curated Unsplash sets por tema (IDs verificados). church = interior/culto/congregação;
// people = retratos para membros/líderes. Determinístico por seed.
const IMG: Record<string, string[]> = {
  church: ['1438032005730-c779502df39b', '1508558936510-0af1e3cccbab', '1503428593586-e225b39bddfe', '1578357078586-491adf1aa5ba', '1517048676732-d65bc937f952'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format` }
/** Photo URL de membro/pessoa (determinístico via seed). */
const photo = (seed: string) => unsplash(IMG.people[imgHash(`ch-${seed}`) % IMG.people.length], 200, 200)

/** Year-relative ISO date, n days from today (negative = past). */
function rel(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** ISO date-time n days from today at a given HH:mm. */
function relAt(days: number, hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

/** Birthday for the current year at month/day (day-of-year independent). */
function birthday(month: number, day: number): string {
  const y = new Date().getFullYear()
  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// ---- Members (~30) ------------------------------------------------------

export const MEMBERS: Member[] = [
  { id: 1, name: 'Ana Beatriz Souza', email: 'ana.souza@email.com', phone: '(11) 98123-4501', photo: photo('m1'), status: 'membro', ministry: 'louvor', cellGroupId: 1, baptized: true, since: '2016-03-12', birthday: birthday(6, new Date().getDate()) },
  { id: 2, name: 'Carlos Eduardo Lima', email: 'cadu.lima@email.com', phone: '(11) 98123-4502', photo: photo('m2'), status: 'membro', ministry: 'diaconia', cellGroupId: 2, baptized: true, since: '2014-08-05', birthday: birthday(2, 18) },
  { id: 3, name: 'Mariana Costa', email: 'mari.costa@email.com', phone: '(11) 98123-4503', photo: photo('m3'), status: 'membro', ministry: 'infantil', cellGroupId: 1, baptized: true, since: '2018-11-20', birthday: birthday(6, new Date().getDate()) },
  { id: 4, name: 'Rafael Almeida', email: 'rafael.almeida@email.com', phone: '(11) 98123-4504', photo: photo('m4'), status: 'congregado', ministry: 'midia', cellGroupId: 3, baptized: false, since: '2022-02-14', birthday: birthday(9, 30) },
  { id: 5, name: 'Juliana Ferreira', email: 'ju.ferreira@email.com', phone: '(11) 98123-4505', photo: photo('m5'), status: 'membro', ministry: 'intercessao', cellGroupId: 4, baptized: true, since: '2013-05-01', birthday: birthday(1, 9) },
  { id: 6, name: 'Pedro Henrique Dias', email: 'pedro.dias@email.com', phone: '(11) 98123-4506', photo: photo('m6'), status: 'visitante', ministry: null, cellGroupId: null, baptized: false, since: rel(-12), birthday: birthday(11, 22) },
  { id: 7, name: 'Larissa Mendes', email: 'larissa.mendes@email.com', phone: '(11) 98123-4507', photo: photo('m7'), status: 'membro', ministry: 'recepcao', cellGroupId: 2, baptized: true, since: '2019-07-07', birthday: birthday(3, 3) },
  { id: 8, name: 'Tiago Rocha', email: 'tiago.rocha@email.com', phone: '(11) 98123-4508', photo: photo('m8'), status: 'membro', ministry: 'louvor', cellGroupId: 5, baptized: true, since: '2015-09-19', birthday: birthday(8, 11) },
  { id: 9, name: 'Beatriz Carvalho', email: 'bia.carvalho@email.com', phone: '(11) 98123-4509', photo: photo('m9'), status: 'congregado', ministry: null, cellGroupId: 6, baptized: false, since: '2023-01-10', birthday: birthday(6, new Date().getDate()) },
  { id: 10, name: 'Gabriel Nunes', email: 'gabriel.nunes@email.com', phone: '(11) 98123-4510', photo: photo('m10'), status: 'membro', ministry: 'midia', cellGroupId: 3, baptized: true, since: '2017-04-23', birthday: birthday(12, 5) },
  { id: 11, name: 'Camila Ribeiro', email: 'camila.ribeiro@email.com', phone: '(11) 98123-4511', photo: photo('m11'), status: 'membro', ministry: 'infantil', cellGroupId: 7, baptized: true, since: '2020-10-02', birthday: birthday(4, 27) },
  { id: 12, name: 'Lucas Martins', email: 'lucas.martins@email.com', phone: '(11) 98123-4512', photo: photo('m12'), status: 'visitante', ministry: null, cellGroupId: null, baptized: false, since: rel(-5), birthday: birthday(10, 15) },
  { id: 13, name: 'Fernanda Gomes', email: 'fe.gomes@email.com', phone: '(11) 98123-4513', photo: photo('m13'), status: 'membro', ministry: 'diaconia', cellGroupId: 4, baptized: true, since: '2012-12-01', birthday: birthday(7, 19) },
  { id: 14, name: 'Bruno Teixeira', email: 'bruno.teixeira@email.com', phone: '(11) 98123-4514', photo: photo('m14'), status: 'membro', ministry: 'louvor', cellGroupId: 5, baptized: true, since: '2016-06-15', birthday: birthday(5, 8) },
  { id: 15, name: 'Patrícia Barbosa', email: 'paty.barbosa@email.com', phone: '(11) 98123-4515', photo: photo('m15'), status: 'congregado', ministry: 'recepcao', cellGroupId: 8, baptized: false, since: '2022-09-09', birthday: birthday(2, 2) },
  { id: 16, name: 'Diego Fernandes', email: 'diego.fernandes@email.com', phone: '(11) 98123-4516', photo: photo('m16'), status: 'membro', ministry: 'intercessao', cellGroupId: 1, baptized: true, since: '2014-01-30', birthday: birthday(11, 11) },
  { id: 17, name: 'Aline Pereira', email: 'aline.pereira@email.com', phone: '(11) 98123-4517', photo: photo('m17'), status: 'membro', ministry: 'infantil', cellGroupId: 6, baptized: true, since: '2019-03-18', birthday: birthday(6, new Date().getDate() + 1) },
  { id: 18, name: 'Marcelo Araújo', email: 'marcelo.araujo@email.com', phone: '(11) 98123-4518', photo: photo('m18'), status: 'membro', ministry: 'midia', cellGroupId: 2, baptized: true, since: '2018-08-22', birthday: birthday(9, 14) },
  { id: 19, name: 'Sabrina Lopes', email: 'sabrina.lopes@email.com', phone: '(11) 98123-4519', photo: photo('m19'), status: 'visitante', ministry: null, cellGroupId: null, baptized: false, since: rel(-2), birthday: birthday(8, 30) },
  { id: 20, name: 'Vinícius Cardoso', email: 'vini.cardoso@email.com', phone: '(11) 98123-4520', photo: photo('m20'), status: 'membro', ministry: 'diaconia', cellGroupId: 7, baptized: true, since: '2015-11-11', birthday: birthday(1, 25) },
  { id: 21, name: 'Letícia Moreira', email: 'leticia.moreira@email.com', phone: '(11) 98123-4521', photo: photo('m21'), status: 'membro', ministry: 'louvor', cellGroupId: 3, baptized: true, since: '2017-02-08', birthday: birthday(3, 17) },
  { id: 22, name: 'Rodrigo Pinto', email: 'rodrigo.pinto@email.com', phone: '(11) 98123-4522', photo: photo('m22'), status: 'congregado', ministry: null, cellGroupId: 8, baptized: false, since: '2023-05-21', birthday: birthday(12, 28) },
  { id: 23, name: 'Tatiane Ramos', email: 'tati.ramos@email.com', phone: '(11) 98123-4523', photo: photo('m23'), status: 'membro', ministry: 'recepcao', cellGroupId: 4, baptized: true, since: '2016-10-19', birthday: birthday(7, 6) },
  { id: 24, name: 'Felipe Cunha', email: 'felipe.cunha@email.com', phone: '(11) 98123-4524', photo: photo('m24'), status: 'membro', ministry: 'intercessao', cellGroupId: 5, baptized: true, since: '2013-09-30', birthday: birthday(4, 4) },
  { id: 25, name: 'Vanessa Rocha', email: 'vanessa.rocha@email.com', phone: '(11) 98123-4525', photo: photo('m25'), status: 'membro', ministry: 'infantil', cellGroupId: 1, baptized: true, since: '2020-01-15', birthday: birthday(10, 21) },
  { id: 26, name: 'André Cavalcanti', email: 'andre.cavalcanti@email.com', phone: '(11) 98123-4526', photo: photo('m26'), status: 'visitante', ministry: null, cellGroupId: null, baptized: false, since: rel(-20), birthday: birthday(5, 13) },
  { id: 27, name: 'Priscila Azevedo', email: 'priscila.azevedo@email.com', phone: '(11) 98123-4527', photo: photo('m27'), status: 'membro', ministry: 'diaconia', cellGroupId: 6, baptized: true, since: '2018-04-11', birthday: birthday(6, new Date().getDate() + 2) },
  { id: 28, name: 'Eduardo Freitas', email: 'eduardo.freitas@email.com', phone: '(11) 98123-4528', photo: photo('m28'), status: 'membro', ministry: 'midia', cellGroupId: 7, baptized: true, since: '2015-07-25', birthday: birthday(2, 14) },
  { id: 29, name: 'Renata Castro', email: 'renata.castro@email.com', phone: '(11) 98123-4529', photo: photo('m29'), status: 'congregado', ministry: 'louvor', cellGroupId: 8, baptized: false, since: '2022-11-30', birthday: birthday(9, 9) },
  { id: 30, name: 'Thiago Monteiro', email: 'thiago.monteiro@email.com', phone: '(11) 98123-4530', photo: photo('m30'), status: 'membro', ministry: 'recepcao', cellGroupId: 2, baptized: true, since: '2014-06-06', birthday: birthday(11, 2) },
]

// ---- Cell groups (8) ----------------------------------------------------

export const CELL_GROUPS: CellGroup[] = [
  { id: 1, name: 'Célula Esperança', leader: 'Ana Beatriz Souza', day: 'qua', time: '20:00', region: 'Centro', address: 'Rua das Flores, 120 — Centro', memberCount: 12 },
  { id: 2, name: 'Célula Graça', leader: 'Carlos Eduardo Lima', day: 'ter', time: '19:30', region: 'Zona Sul', address: 'Av. Brasil, 845 — Jardim Sul', memberCount: 9 },
  { id: 3, name: 'Célula Vida Nova', leader: 'Letícia Moreira', day: 'qui', time: '20:00', region: 'Zona Norte', address: 'Rua Pedro Álvares, 33 — Vila Nova', memberCount: 11 },
  { id: 4, name: 'Célula Restauração', leader: 'Juliana Ferreira', day: 'seg', time: '20:00', region: 'Zona Leste', address: 'Rua Santa Rita, 210 — Parque Leste', memberCount: 8 },
  { id: 5, name: 'Célula Reviver', leader: 'Tiago Rocha', day: 'sex', time: '19:30', region: 'Zona Oeste', address: 'Av. das Nações, 1500 — Alto Oeste', memberCount: 10 },
  { id: 6, name: 'Célula Luz', leader: 'Aline Pereira', day: 'qua', time: '19:00', region: 'Centro', address: 'Rua do Comércio, 78 — Centro', memberCount: 7 },
  { id: 7, name: 'Célula Fé', leader: 'Camila Ribeiro', day: 'ter', time: '20:00', region: 'Zona Sul', address: 'Rua das Acácias, 402 — Vila Mariana', memberCount: 13 },
  { id: 8, name: 'Célula Aliança', leader: 'Patrícia Barbosa', day: 'qui', time: '19:30', region: 'Zona Leste', address: 'Av. Independência, 990 — Vila Prudente', memberCount: 6 },
]

// ---- Events / cultos (16) ----------------------------------------------

export const EVENTS: ChurchEvent[] = [
  { id: 1, title: 'Culto de Celebração', type: 'culto', date: relAt(2, '19:00'), location: 'Templo Sede', attendance: 0, capacity: 600, description: 'Culto de adoração e palavra, aberto a toda a comunidade.', featured: true },
  { id: 2, title: 'Culto da Família', type: 'culto', date: relAt(5, '10:00'), location: 'Templo Sede', attendance: 0, capacity: 600, description: 'Encontro matinal voltado para famílias e novos visitantes.', featured: true },
  { id: 3, title: 'Conferência Avivamento 2026', type: 'conferencia', date: relAt(18, '19:30'), location: 'Centro de Convenções', attendance: 0, capacity: 1200, description: 'Três dias de louvor, ensino e ministração com convidados especiais.', featured: true },
  { id: 4, title: 'Curso de Batismo', type: 'curso', date: relAt(9, '20:00'), location: 'Sala 2 — Anexo', attendance: 0, capacity: 40, description: 'Preparação para o batismo nas águas, em quatro encontros.' },
  { id: 5, title: 'Reunião de Líderes', type: 'reuniao', date: relAt(3, '20:00'), location: 'Sala de Reuniões', attendance: 0, capacity: 60, description: 'Alinhamento mensal de líderes de células e ministérios.' },
  { id: 6, title: 'Culto de Oração', type: 'culto', date: relAt(1, '19:30'), location: 'Templo Sede', attendance: 0, capacity: 600, description: 'Noite de intercessão e busca pela presença de Deus.' },
  { id: 7, title: 'Encontro de Jovens', type: 'reuniao', date: relAt(6, '19:00'), location: 'Salão de Eventos', attendance: 0, capacity: 250, description: 'Louvor, comunhão e palavra para a juventude.' },
  { id: 8, title: 'Culto de Santa Ceia', type: 'culto', date: relAt(12, '19:00'), location: 'Templo Sede', attendance: 0, capacity: 600, description: 'Celebração mensal da Santa Ceia do Senhor.' },
  { id: 9, title: 'Culto de Celebração', type: 'culto', date: relAt(-5, '19:00'), location: 'Templo Sede', attendance: 512, capacity: 600, description: 'Culto de adoração e palavra.' },
  { id: 10, title: 'Culto da Família', type: 'culto', date: relAt(-2, '10:00'), location: 'Templo Sede', attendance: 478, capacity: 600, description: 'Encontro matinal de famílias.' },
  { id: 11, title: 'Culto de Oração', type: 'culto', date: relAt(-6, '19:30'), location: 'Templo Sede', attendance: 305, capacity: 600, description: 'Noite de intercessão.' },
  { id: 12, title: 'Encontro de Jovens', type: 'reuniao', date: relAt(-8, '19:00'), location: 'Salão de Eventos', attendance: 198, capacity: 250, description: 'Louvor e comunhão da juventude.' },
  { id: 13, title: 'Reunião de Líderes', type: 'reuniao', date: relAt(-11, '20:00'), location: 'Sala de Reuniões', attendance: 48, capacity: 60, description: 'Alinhamento mensal de liderança.' },
  { id: 14, title: 'Culto de Celebração', type: 'culto', date: relAt(-12, '19:00'), location: 'Templo Sede', attendance: 534, capacity: 600, description: 'Culto de adoração e palavra.' },
  { id: 15, title: 'Curso de Discipulado', type: 'curso', date: relAt(-15, '20:00'), location: 'Sala 1 — Anexo', attendance: 36, capacity: 40, description: 'Formação de novos discípulos.' },
  { id: 16, title: 'Culto de Santa Ceia', type: 'culto', date: relAt(-19, '19:00'), location: 'Templo Sede', attendance: 489, capacity: 600, description: 'Celebração da Santa Ceia.' },
]

// ---- Ministries (6) -----------------------------------------------------

export const MINISTRIES: Ministry[] = [
  { id: 1, key: 'louvor', leader: 'Bruno Teixeira', members: 18, description: 'Ministério de música e adoração nos cultos e eventos.' },
  { id: 2, key: 'infantil', leader: 'Mariana Costa', members: 14, description: 'Ensino e cuidado das crianças durante os cultos.' },
  { id: 3, key: 'diaconia', leader: 'Fernanda Gomes', members: 22, description: 'Serviço, ordem e apoio prático à igreja e à comunidade.' },
  { id: 4, key: 'intercessao', leader: 'Diego Fernandes', members: 11, description: 'Grupo dedicado à oração e à intercessão pela igreja.' },
  { id: 5, key: 'midia', leader: 'Gabriel Nunes', members: 9, description: 'Som, projeção, transmissão e redes sociais.' },
  { id: 6, key: 'recepcao', leader: 'Larissa Mendes', members: 16, description: 'Acolhimento de membros e visitantes na chegada.' },
]

// ---- Offerings (dízimos / ofertas / missões) ----------------------------

const OFF_METHODS: PaymentMethod[] = ['pix', 'card', 'cash', 'transfer']

function makeOfferings(): Offering[] {
  const out: Offering[] = []
  let id = 1
  const seedAmounts: Record<OfferingType, number[]> = {
    dizimo: [350, 500, 220, 800, 150, 600, 430, 1200, 90, 310],
    oferta: [50, 120, 35, 200, 80, 45, 160, 25],
    missoes: [300, 150, 500, 100, 250],
  }
  ;(Object.keys(seedAmounts) as OfferingType[]).forEach((type) => {
    seedAmounts[type].forEach((amount, i) => {
      const member = MEMBERS[(id * 3 + i) % MEMBERS.length]
      out.push({
        id: id++,
        memberId: member.id,
        memberName: member.name,
        type,
        amount,
        date: rel(-((i * 4 + (type === 'oferta' ? 1 : type === 'missoes' ? 2 : 0)) % 60)),
        method: OFF_METHODS[(id + i) % OFF_METHODS.length],
      })
    })
  })
  return out.sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export const OFFERINGS: Offering[] = makeOfferings()

// ---- Volunteer schedules (escalas) -------------------------------------

export const SCHEDULES: Schedule[] = [
  { id: 1, ministry: 'louvor', role: 'Ministro de louvor', volunteerId: 14, volunteerName: 'Bruno Teixeira', date: relAt(2, '19:00'), eventTitle: 'Culto de Celebração', confirmed: true },
  { id: 2, ministry: 'louvor', role: 'Backing vocal', volunteerId: 1, volunteerName: 'Ana Beatriz Souza', date: relAt(2, '19:00'), eventTitle: 'Culto de Celebração', confirmed: true },
  { id: 3, ministry: 'midia', role: 'Operador de som', volunteerId: 10, volunteerName: 'Gabriel Nunes', date: relAt(2, '19:00'), eventTitle: 'Culto de Celebração', confirmed: true },
  { id: 4, ministry: 'midia', role: 'Projeção', volunteerId: 18, volunteerName: 'Marcelo Araújo', date: relAt(2, '19:00'), eventTitle: 'Culto de Celebração', confirmed: false },
  { id: 5, ministry: 'recepcao', role: 'Recepção principal', volunteerId: 7, volunteerName: 'Larissa Mendes', date: relAt(2, '19:00'), eventTitle: 'Culto de Celebração', confirmed: true },
  { id: 6, ministry: 'infantil', role: 'Professora — Sala Kids', volunteerId: 3, volunteerName: 'Mariana Costa', date: relAt(5, '10:00'), eventTitle: 'Culto da Família', confirmed: true },
  { id: 7, ministry: 'infantil', role: 'Auxiliar — Sala Kids', volunteerId: 25, volunteerName: 'Vanessa Rocha', date: relAt(5, '10:00'), eventTitle: 'Culto da Família', confirmed: true },
  { id: 8, ministry: 'diaconia', role: 'Santa Ceia', volunteerId: 13, volunteerName: 'Fernanda Gomes', date: relAt(12, '19:00'), eventTitle: 'Culto de Santa Ceia', confirmed: false },
  { id: 9, ministry: 'diaconia', role: 'Ordem e apoio', volunteerId: 20, volunteerName: 'Vinícius Cardoso', date: relAt(12, '19:00'), eventTitle: 'Culto de Santa Ceia', confirmed: true },
  { id: 10, ministry: 'intercessao', role: 'Equipe de oração', volunteerId: 5, volunteerName: 'Juliana Ferreira', date: relAt(1, '19:30'), eventTitle: 'Culto de Oração', confirmed: true },
  { id: 11, ministry: 'intercessao', role: 'Equipe de oração', volunteerId: 24, volunteerName: 'Felipe Cunha', date: relAt(1, '19:30'), eventTitle: 'Culto de Oração', confirmed: true },
  { id: 12, ministry: 'louvor', role: 'Tecladista', volunteerId: 8, volunteerName: 'Tiago Rocha', date: relAt(5, '10:00'), eventTitle: 'Culto da Família', confirmed: false },
  { id: 13, ministry: 'recepcao', role: 'Apoio de recepção', volunteerId: 30, volunteerName: 'Thiago Monteiro', date: relAt(5, '10:00'), eventTitle: 'Culto da Família', confirmed: true },
  { id: 14, ministry: 'midia', role: 'Transmissão online', volunteerId: 28, volunteerName: 'Eduardo Freitas', date: relAt(12, '19:00'), eventTitle: 'Culto de Santa Ceia', confirmed: true },
]

// ---- Dashboard period series -------------------------------------------

export const PERIOD_SERIES: PeriodSeries = {
  categories: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'],
  attendance: [468, 502, 489, 534, 478, 512, 305, 521],
  offerings: [8200, 9100, 7800, 10400, 8900, 11200, 7600, 10800],
}

// ---- Public site content -----------------------------------------------

export interface ServiceTime {
  day: WeekDay
  time: string
  title: string
}

export const SERVICE_TIMES: ServiceTime[] = [
  { day: 'dom', time: '10:00', title: 'Culto da Família' },
  { day: 'dom', time: '19:00', title: 'Culto de Celebração' },
  { day: 'qua', time: '19:30', title: 'Culto de Oração' },
  { day: 'sab', time: '19:00', title: 'Encontro de Jovens' },
]

export interface Testimonial {
  id: number
  name: string
  roleKey: MinistryKey | 'visitante'
  avatar: string
  quoteKey: string
}

export const TESTIMONIALS: Testimonial[] = [
  { id: 1, name: 'Juliana Ferreira', roleKey: 'intercessao', avatar: photo('t1'), quoteKey: 'home.testimonials.t1' },
  { id: 2, name: 'Rafael Almeida', roleKey: 'midia', avatar: photo('t2'), quoteKey: 'home.testimonials.t2' },
  { id: 3, name: 'Pedro Henrique Dias', roleKey: 'visitante', avatar: photo('t3'), quoteKey: 'home.testimonials.t3' },
]
