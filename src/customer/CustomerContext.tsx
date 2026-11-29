import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useWorkspace } from '../app/WorkspaceContext'
import type { ConsultationCase, CustomerDemoAppointmentInput } from '../types/domain'
import { analyzeNeeds } from './domain/analyzeNeeds'
import { toAdvisorCase } from './domain/toAdvisorCase'
import { createBlankCustomerForm, type AnalysisResult, type CustomerForm } from './domain/types'

const DRAFT_KEY = 'e-life-advisor:customer-draft:v1'

interface CustomerSession {
  schemaVersion: 1
  form: CustomerForm
  savedCaseId?: string
}

const readSession = (): CustomerSession => {
  try {
    const saved = localStorage.getItem(DRAFT_KEY)
    if (!saved) return { schemaVersion: 1, form: createBlankCustomerForm() }
    const parsed = JSON.parse(saved) as Partial<CustomerSession>
    if (!parsed.form || typeof parsed.form !== 'object') return { schemaVersion: 1, form: createBlankCustomerForm() }
    return { schemaVersion: 1, form: { ...createBlankCustomerForm(), ...parsed.form }, savedCaseId: parsed.savedCaseId }
  } catch {
    return { schemaVersion: 1, form: createBlankCustomerForm() }
  }
}

interface CustomerContextValue {
  form: CustomerForm
  analysis: AnalysisResult
  savedCase?: ConsultationCase
  updateForm: (updater: CustomerForm | ((current: CustomerForm) => CustomerForm)) => void
  saveNeed: () => ConsultationCase
  createAppointment: (input: CustomerDemoAppointmentInput) => boolean
  deleteCustomerDemo: (caseId: string) => void
  clearQuestionnaire: () => void
  resetCustomerDemos: () => void
}

const CustomerContext = createContext<CustomerContextValue | null>(null)

export function CustomerProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspace()
  const [session, setSession] = useState<CustomerSession>(readSession)
  const savedCase = workspace.state.cases.find((item) => item.id === session.savedCaseId && item.source === 'customer_demo')
  const analysis = useMemo(() => analyzeNeeds(session.form), [session.form])

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(session))
  }, [session])

  const updateForm = useCallback((updater: CustomerForm | ((current: CustomerForm) => CustomerForm)) => {
    setSession((current) => ({ ...current, form: typeof updater === 'function' ? updater(current.form) : updater }))
  }, [])

  const saveNeed = useCallback(() => {
    if (savedCase) return savedCase
    const created = workspace.createCustomerDemo(toAdvisorCase(session.form, analysis))
    setSession((current) => ({ ...current, savedCaseId: created.id }))
    return created
  }, [analysis, savedCase, session.form, workspace])

  const createAppointment = useCallback((input: CustomerDemoAppointmentInput) => {
    const item = savedCase || saveNeed()
    return workspace.createCustomerDemoAppointment(item.id, input)
  }, [saveNeed, savedCase, workspace])

  const clearQuestionnaire = useCallback(() => setSession({ schemaVersion: 1, form: createBlankCustomerForm() }), [])
  const resetCustomerDemos = useCallback(() => {
    workspace.resetCustomerDemos()
    setSession({ schemaVersion: 1, form: createBlankCustomerForm() })
  }, [workspace])

  const deleteCustomerDemo = useCallback((caseId: string) => {
    workspace.deleteCustomerDemo(caseId)
    setSession((current) => current.savedCaseId === caseId ? { schemaVersion: 1, form: createBlankCustomerForm() } : current)
  }, [workspace])

  const value = useMemo<CustomerContextValue>(() => ({ form: session.form, analysis, savedCase, updateForm, saveNeed, createAppointment, clearQuestionnaire, deleteCustomerDemo, resetCustomerDemos }), [analysis, clearQuestionnaire, createAppointment, deleteCustomerDemo, resetCustomerDemos, saveNeed, savedCase, session.form, updateForm])
  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>
}

export function useCustomer() {
  const context = useContext(CustomerContext)
  if (!context) throw new Error('useCustomer 必須在 CustomerProvider 中使用')
  return context
}
