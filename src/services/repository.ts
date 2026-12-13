import type { AdvisorPlan, Appointment, AppointmentFilters, CaseActivity, CaseFilters, CaseStatus, ConsultationCase, CustomerDemoAppointmentInput, CustomerDemoDetails, CustomerNeeds, ChecklistItem, FollowUpReminder, MockState, Product, ProductFilters, ReminderStatus, ServiceRecord } from '../types/domain'
import { createInitialState } from '../data/mockData'
import { assertTransition } from './statusMachine'

const STORAGE_KEY = 'e-life-advisor:mock-state:v1'
const SCHEMA_VERSION = 3
const now = () => new Date().toISOString()
const id = (prefix: string) => `${prefix}-${crypto.randomUUID()}`

export interface CustomerDemoCaseInput {
  personaType: string
  needs: CustomerNeeds
  checklist: ChecklistItem[]
  details: Pick<CustomerDemoDetails, 'form' | 'analysis'>
}

export interface CustomerDemoCaseCreation {
  state: MockState
  case: ConsultationCase
}

export interface WorkspaceRepository {
  getState(): MockState
  reset(): MockState
  listCases(filters?: CaseFilters): ConsultationCase[]
  getCase(idOrCode: string): ConsultationCase | undefined
  listAppointments(filters?: AppointmentFilters): Appointment[]
  listProducts(filters?: ProductFilters): Product[]
  updateStatus(caseId: string, status: CaseStatus, message: string): MockState
  requestReschedule(caseId: string, preferredDate: string, reason: string): MockState
  updateChecklist(caseId: string, checklist: ConsultationCase['checklist']): MockState
  attachProducts(caseId: string, productIds: string[]): MockState
  savePreparationNote(caseId: string, note: string): MockState
  saveAdvisorPlan(caseId: string, plan: AdvisorPlan): MockState
  saveRecord(record: ServiceRecord): MockState
  saveReminder(reminder: FollowUpReminder): MockState
  updateReminderStatus(reminderId: string, status: ReminderStatus): MockState
  createCustomerDemo(input: CustomerDemoCaseInput): CustomerDemoCaseCreation
  createCustomerDemoAppointment(caseId: string, input: CustomerDemoAppointmentInput): MockState
  deleteCustomerDemo(caseId: string): MockState
  resetCustomerDemos(): MockState
  reload(): MockState
  activitiesForCase(caseId: string): CaseActivity[]
}

const matchesCase = (item: ConsultationCase, filters?: CaseFilters) => {
  if (!filters) return true
  const query = filters.query?.trim().toLowerCase()
  const queryMatch = !query || [item.caseCode, item.personaType, ...item.needs.painPoints].join(' ').toLowerCase().includes(query)
  return queryMatch && (!filters.status || filters.status === 'all' || item.status === filters.status)
    && (!filters.persona || filters.persona === 'all' || item.personaType === filters.persona)
}

const matchesProduct = (item: Product, filters?: ProductFilters) => {
  if (!filters) return true
  const query = filters.query?.trim().toLowerCase()
  const queryMatch = !query || [item.brand, item.model, item.category, ...item.features].join(' ').toLowerCase().includes(query)
  const categoryMatch = !filters.category || filters.category === 'all' || item.category === filters.category
  const price = item.priceTwd ?? Infinity
  const budgetMatch = !filters.budget || filters.budget === 'all'
    || (filters.budget === 'under5000' && price < 5000)
    || (filters.budget === '5000to10000' && price >= 5000 && price <= 10000)
    || (filters.budget === 'over10000' && price > 10000)
  return queryMatch && categoryMatch && budgetMatch
}

export class LocalStorageRepository implements WorkspaceRepository {
  private state: MockState

  constructor() {
    this.state = this.read()
  }

  private normalize(value: unknown): MockState {
    const initial = createInitialState()
    if (!value || typeof value !== 'object') return initial
    const candidate = value as Partial<MockState>
    if (!Array.isArray(candidate.cases) || !Array.isArray(candidate.appointments) || !Array.isArray(candidate.products) || !Array.isArray(candidate.records) || !Array.isArray(candidate.activities)) return initial
    return {
      schemaVersion: SCHEMA_VERSION,
      cases: candidate.cases,
      appointments: candidate.appointments,
      products: candidate.products,
      records: candidate.records,
      activities: candidate.activities,
      reminders: Array.isArray(candidate.reminders) ? candidate.reminders : [],
    }
  }

  private read(): MockState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? this.normalize(JSON.parse(saved)) : createInitialState()
    } catch {
      return createInitialState()
    }
  }

  private commit(state: MockState) {
    this.state = { ...state, schemaVersion: SCHEMA_VERSION }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state))
    return this.getState()
  }

  getState = () => structuredClone(this.state)

  reload = () => {
    this.state = this.read()
    return this.getState()
  }

  reset = () => this.commit(createInitialState())

  listCases = (filters?: CaseFilters) => this.state.cases.filter((item) => matchesCase(item, filters)).map((item) => structuredClone(item))

  getCase = (idOrCode: string) => {
    const item = this.state.cases.find((candidate) => candidate.id === idOrCode || candidate.caseCode === idOrCode)
    return item ? structuredClone(item) : undefined
  }

  listAppointments = (filters?: AppointmentFilters) => this.state.appointments.filter((item) => {
    const related = this.state.cases.find((candidate) => candidate.id === item.caseId)
    const query = filters?.query?.trim().toLowerCase()
    const queryMatch = !query || [related?.caseCode, related?.needs.painPoints.join(' '), item.storeId].join(' ').toLowerCase().includes(query)
    return queryMatch && (!filters?.status || filters.status === 'all' || item.status === filters.status)
      && (!filters?.date || item.preferredDate === filters.date)
  }).map((item) => structuredClone(item))

  listProducts = (filters?: ProductFilters) => this.state.products.filter((item) => matchesProduct(item, filters)).map((item) => structuredClone(item))

  updateStatus = (caseId: string, status: CaseStatus, message: string) => {
    const target = this.state.cases.find((item) => item.id === caseId)
    if (!target) throw new Error('找不到案件')
    assertTransition(target.status, status)
    const updatedAt = now()
    const next: MockState = {
      ...this.state,
      cases: this.state.cases.map((item) => item.id === caseId ? { ...item, status, updatedAt } : item),
      appointments: this.state.appointments.map((item) => item.caseId === caseId ? {
        ...item,
        status,
        ...(status === 'confirmed' ? { confirmedDateTime: `${item.preferredDate}T14:00:00+08:00` } : {}),
      } : item),
      activities: [{ id: id('activity'), caseId, kind: 'status', message, createdAt: updatedAt, actorLabel: '示範店員' }, ...this.state.activities],
    }
    return this.commit(next)
  }

  requestReschedule = (caseId: string, preferredDate: string, reason: string) => {
    const target = this.state.cases.find((item) => item.id === caseId)
    if (!target) throw new Error('找不到案件')
    assertTransition(target.status, 'reschedule_requested')
    const updatedAt = now()
    return this.commit({
      ...this.state,
      cases: this.state.cases.map((item) => item.id === caseId ? { ...item, status: 'reschedule_requested', updatedAt } : item),
      appointments: this.state.appointments.map((item) => item.caseId === caseId ? { ...item, status: 'reschedule_requested', preferredDate, rescheduleReason: reason } : item),
      activities: [{ id: id('activity'), caseId, kind: 'reschedule', message: `已提出改期至 ${preferredDate}：${reason}`, createdAt: updatedAt, actorLabel: '示範店員' }, ...this.state.activities],
    })
  }

  updateChecklist = (caseId: string, checklist: ConsultationCase['checklist']) => {
    const next = { ...this.state, cases: this.state.cases.map((item) => item.id === caseId ? { ...item, checklist, updatedAt: now() } : item) }
    return this.commit(next)
  }

  attachProducts = (caseId: string, productIds: string[]) => {
    const target = this.getCase(caseId)
    if (!target) throw new Error('找不到案件')
    const attachedProductIds = [...new Set([...target.attachedProductIds, ...productIds])]
    const next = {
      ...this.state,
      cases: this.state.cases.map((item) => item.id === caseId ? { ...item, attachedProductIds, updatedAt: now() } : item),
      activities: [{ id: id('activity'), caseId, kind: 'product', message: `已加入 ${productIds.length} 項示範商品至準備清單。`, createdAt: now(), actorLabel: '示範店員' }, ...this.state.activities],
    }
    return this.commit(next)
  }

  savePreparationNote = (caseId: string, note: string) => this.commit({
    ...this.state,
    cases: this.state.cases.map((item) => item.id === caseId ? { ...item, preparationNote: note, updatedAt: now() } : item),
  })

  saveAdvisorPlan = (caseId: string, plan: AdvisorPlan) => {
    const target = this.state.cases.find((item) => item.id === caseId)
    if (!target) throw new Error('找不到案件')
    const updatedAt = now()
    return this.commit({
      ...this.state,
      cases: this.state.cases.map((item) => item.id === caseId ? { ...item, advisorPlan: plan, updatedAt } : item),
      activities: [{ id: id('activity'), caseId, kind: 'advisor_plan', message: `已儲存「${plan.title}」顧問方案。`, createdAt: updatedAt, actorLabel: '示範店員' }, ...this.state.activities],
    })
  }

  saveRecord = (record: ServiceRecord) => {
    const exists = this.state.records.some((item) => item.id === record.id)
    const next = {
      ...this.state,
      records: exists ? this.state.records.map((item) => item.id === record.id ? record : item) : [record, ...this.state.records],
      activities: [{ id: id('activity'), caseId: record.caseId, kind: 'record', message: '已儲存一筆顧問服務紀錄。', createdAt: now(), actorLabel: '示範店員' }, ...this.state.activities],
    }
    return this.commit(next)
  }

  saveReminder = (reminder: FollowUpReminder) => {
    if (!this.state.cases.some((item) => item.id === reminder.caseId)) throw new Error('提醒必須關聯到既有案件')
    const exists = this.state.reminders.some((item) => item.id === reminder.id)
    const updatedAt = now()
    const saved = { ...reminder, updatedAt }
    return this.commit({
      ...this.state,
      reminders: exists ? this.state.reminders.map((item) => item.id === reminder.id ? saved : item) : [saved, ...this.state.reminders],
      activities: [{ id: id('activity'), caseId: reminder.caseId, kind: 'reminder', message: exists ? `已更新追蹤提醒：${reminder.type}。` : `已建立追蹤提醒：${reminder.type}。`, createdAt: updatedAt, actorLabel: '示範店員' }, ...this.state.activities],
    })
  }

  updateReminderStatus = (reminderId: string, status: ReminderStatus) => {
    const target = this.state.reminders.find((item) => item.id === reminderId)
    if (!target) throw new Error('找不到追蹤提醒')
    const updatedAt = now()
    const label = status === 'completed' ? '完成' : status === 'cancelled' ? '取消' : '恢復待處理'
    return this.commit({
      ...this.state,
      reminders: this.state.reminders.map((item) => item.id === reminderId ? { ...item, status, updatedAt, ...(status === 'completed' ? { completedAt: updatedAt } : { completedAt: undefined }) } : item),
      activities: [{ id: id('activity'), caseId: target.caseId, kind: 'reminder', message: `已${label}追蹤提醒：${target.type}。`, createdAt: updatedAt, actorLabel: '示範店員' }, ...this.state.activities],
    })
  }

  createCustomerDemo = (input: CustomerDemoCaseInput): CustomerDemoCaseCreation => {
    const createdAt = now()
    const caseId = id('case')
    const caseCode = `EL-DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
    const item: ConsultationCase = {
      id: caseId,
      caseCode,
      personaType: input.personaType,
      needs: input.needs,
      status: 'requested',
      createdAt,
      updatedAt: createdAt,
      source: 'customer_demo',
      checklist: input.checklist,
      attachedProductIds: [],
      customerDemo: {
        schemaVersion: 1,
        form: input.details.form,
        analysis: input.details.analysis,
        savedAt: createdAt,
        appointmentRequested: false,
      },
    }
    const state = this.commit({
      ...this.state,
      cases: [item, ...this.state.cases],
      activities: [{ id: id('activity'), caseId, kind: 'customer_need', message: '顧客端已保存一筆生活需求示範，尚未提出預約。', createdAt, actorLabel: '示範顧客端' }, ...this.state.activities],
    })
    return { state, case: structuredClone(item) }
  }

  createCustomerDemoAppointment = (caseId: string, input: CustomerDemoAppointmentInput) => {
    const target = this.state.cases.find((item) => item.id === caseId)
    if (!target || target.source !== 'customer_demo' || !target.customerDemo) throw new Error('找不到可建立示範預約的顧客需求')
    if (target.customerDemo.appointmentRequested || this.state.appointments.some((item) => item.caseId === caseId)) throw new Error('此需求已建立示範預約申請')
    if (!input.preferredDate || !input.preferredPeriod || !input.storeId) throw new Error('請完整選擇示範門市、日期與時段')
    const updatedAt = now()
    return this.commit({
      ...this.state,
      cases: this.state.cases.map((item) => item.id === caseId ? {
        ...item,
        updatedAt,
        customerDemo: { ...item.customerDemo!, appointmentRequested: true, appointmentNote: input.note?.trim() || undefined },
      } : item),
      appointments: [{
        id: id('appt'),
        caseId,
        storeId: input.storeId,
        preferredDate: input.preferredDate,
        preferredPeriod: input.preferredPeriod,
        status: 'requested',
      }, ...this.state.appointments],
      activities: [{ id: id('activity'), caseId, kind: 'application', message: '已建立門市諮詢示範申請，等待示範店員處理。', createdAt: updatedAt, actorLabel: '示範顧客端' }, ...this.state.activities],
    })
  }

  resetCustomerDemos = () => {
    const ids = new Set(this.state.cases.filter((item) => item.source === 'customer_demo').map((item) => item.id))
    return this.commit({
      ...this.state,
      cases: this.state.cases.filter((item) => !ids.has(item.id)),
      appointments: this.state.appointments.filter((item) => !ids.has(item.caseId)),
      records: this.state.records.filter((item) => !ids.has(item.caseId)),
      activities: this.state.activities.filter((item) => !ids.has(item.caseId)),
    })
  }

  deleteCustomerDemo = (caseId: string) => {
    const target = this.state.cases.find((item) => item.id === caseId)
    if (!target || target.source !== 'customer_demo') throw new Error('找不到可刪除的顧客端示範需求')
    return this.commit({
      ...this.state,
      cases: this.state.cases.filter((item) => item.id !== caseId),
      appointments: this.state.appointments.filter((item) => item.caseId !== caseId),
      records: this.state.records.filter((item) => item.caseId !== caseId),
      activities: this.state.activities.filter((item) => item.caseId !== caseId),
    })
  }

  activitiesForCase = (caseId: string) => this.state.activities.filter((item) => item.caseId === caseId).map((item) => structuredClone(item))
}

/** Remote mode only declares the boundary. A real implementation must use an authenticated backend. */
export class RemoteRepository implements WorkspaceRepository {
  private unsupported(): never { throw new Error('尚未設定受權限控管的遠端資料服務，已維持示範資料模式。') }
  getState(): MockState { return this.unsupported() }
  reset(): MockState { return this.unsupported() }
  listCases(): ConsultationCase[] { return this.unsupported() }
  getCase(): ConsultationCase | undefined { return this.unsupported() }
  listAppointments(): Appointment[] { return this.unsupported() }
  listProducts(): Product[] { return this.unsupported() }
  updateStatus(): MockState { return this.unsupported() }
  requestReschedule(): MockState { return this.unsupported() }
  updateChecklist(): MockState { return this.unsupported() }
  attachProducts(): MockState { return this.unsupported() }
  savePreparationNote(): MockState { return this.unsupported() }
  saveAdvisorPlan(): MockState { return this.unsupported() }
  saveRecord(): MockState { return this.unsupported() }
  saveReminder(): MockState { return this.unsupported() }
  updateReminderStatus(): MockState { return this.unsupported() }
  createCustomerDemo(): CustomerDemoCaseCreation { return this.unsupported() }
  createCustomerDemoAppointment(): MockState { return this.unsupported() }
  deleteCustomerDemo(): MockState { return this.unsupported() }
  resetCustomerDemos(): MockState { return this.unsupported() }
  reload(): MockState { return this.unsupported() }
  activitiesForCase(): CaseActivity[] { return this.unsupported() }
}
