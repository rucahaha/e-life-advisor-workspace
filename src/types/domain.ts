export type CaseStatus =
  | 'requested'
  | 'confirmed'
  | 'preparing'
  | 'prepared'
  | 'served'
  | 'closed'
  | 'cancelled'
  | 'reschedule_requested'
  | 'unreachable'

export type SourceType = 'demo' | 'public' | 'authorized_internal'
export type AppMode = 'mock' | 'connected'
export type CaseSource = 'customer_netlify' | 'customer_demo' | 'manual_demo' | 'import'

/** Non-sensitive questionnaire data saved by the customer-side prototype. */
export interface CustomerDemoFormSnapshot {
  petTypes: string[]
  petOther: string
  petCounts: Record<string, number>
  aloneHours: string
  household: string[]
  householdOther: string
  environment: string[]
  painPoints: string[]
  painOther: string
  priorityPainPoint: string
  scenarioNotes: string
  dwellingType: string
  dwellingOther: string
  layout: string
  layoutOther: string
  floorConditions: string[]
  primarySpace: string
  areaMode: 'known' | 'dimensions' | 'unknown'
  knownArea: string
  lengthMeters: string
  widthMeters: string
  existingDevices: string[]
  deviceOther: string
  deviceDetails: string
  budgetMode: 'amount' | 'above' | 'unknown'
  budgetAmount: number | null
}

export interface CustomerDemoRecommendation {
  id: string
  title: string
  category: string
  reason: string
  limitation: string
  staffQuestion: string
}

export interface CustomerDemoAnalysis {
  primaryFocus: string
  primaryReason: string
  recommendations: CustomerDemoRecommendation[]
  informationGaps: string[]
  areaEstimate?: number
}

export interface CustomerDemoDetails {
  schemaVersion: 1
  form: CustomerDemoFormSnapshot
  analysis: CustomerDemoAnalysis
  savedAt: string
  appointmentRequested: boolean
  appointmentNote?: string
}

export interface CustomerDemoAppointmentInput {
  storeId: string
  preferredDate: string
  preferredPeriod: string
  note?: string
}

export interface CustomerNeeds {
  petTypes: string[]
  petCount?: number
  aloneHours?: string
  painPoints: string[]
  budgetRange: string
  existingDevices: string[]
  housingType?: string
  extraNotes?: string
}

export interface ConsultationCase {
  id: string
  caseCode: string
  personaType: string
  needs: CustomerNeeds
  status: CaseStatus
  assignedStaffId?: string
  createdAt: string
  updatedAt: string
  source: CaseSource
  checklist: ChecklistItem[]
  attachedProductIds: string[]
  preparationNote?: string
  customerDemo?: CustomerDemoDetails
  advisorPlan?: AdvisorPlan
}

export interface Appointment {
  id: string
  caseId: string
  storeId: string
  preferredDate: string
  preferredPeriod: string
  confirmedDateTime?: string
  status: CaseStatus
  contactReference?: string
  consentRecordedAt?: string
  rescheduleReason?: string
}

export interface Product {
  id: string
  brand: string
  model: string
  category: ProductCategory
  features: string[]
  specs: Record<string, string>
  priceTwd?: number
  warrantyNote?: string
  inventoryNote?: string
  sourceType: SourceType
  lastVerifiedAt?: string
}

export type ProductCategory = '空氣品質' | '地板清潔' | '居家監控' | '智慧照明' | '智慧生活'

export interface ServiceRecord {
  id: string
  caseId: string
  staffId?: string
  happenedAt: string
  summary: string
  recommendedProductIds: string[]
  outcome: string
  followUpItems: string[]
  aiDraft?: string
  staffConfirmed: boolean
}

export type AdvisorPlanKind = 'economy' | 'balanced' | 'advanced'

export interface AdvisorPlan {
  id: string
  kind: AdvisorPlanKind
  title: string
  productIds: string[]
  totalTwd: number
  rationale: string
  limitations: string[]
  staffNote: string
  selectedAt: string
}

export type ReminderType = '操作教學' | '設備設定' | '濾網更換確認' | '使用狀況回訪' | '其他'
export type ReminderStatus = 'pending' | 'completed' | 'cancelled'

export interface FollowUpReminder {
  id: string
  caseId: string
  type: ReminderType
  dueDate: string
  note: string
  status: ReminderStatus
  createdAt: string
  updatedAt: string
  completedAt?: string
}

export interface CaseActivity {
  id: string
  caseId: string
  kind: string
  message: string
  createdAt: string
  actorLabel: string
}

export interface ChecklistItem {
  id: string
  text: string
  completed: boolean
}

export interface MockState {
  schemaVersion?: number
  cases: ConsultationCase[]
  appointments: Appointment[]
  products: Product[]
  records: ServiceRecord[]
  activities: CaseActivity[]
  reminders: FollowUpReminder[]
}

export interface CaseFilters {
  query?: string
  status?: CaseStatus | 'all'
  persona?: string | 'all'
}

export interface AppointmentFilters {
  query?: string
  status?: CaseStatus | 'all'
  date?: string
}

export interface ProductFilters {
  query?: string
  category?: ProductCategory | 'all'
  budget?: 'all' | 'under5000' | '5000to10000' | 'over10000'
}

export type AssistantPage = 'dashboard' | 'appointments' | 'customers' | 'products' | 'records'

export interface AssistantReply {
  title: string
  body: string
  source: string
  limitations: string
}
