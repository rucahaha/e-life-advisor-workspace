import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LocalStorageRepository, type CustomerDemoCaseInput } from '../services/repository'
import type { AdvisorPlan, AppMode, CaseStatus, ChecklistItem, ConsultationCase, CustomerDemoAppointmentInput, FollowUpReminder, MockState, ReminderStatus, ServiceRecord } from '../types/domain'

const repository = new LocalStorageRepository()

interface WorkspaceContextValue {
  state: MockState
  mode: AppMode
  activeCaseId?: string
  toast?: string
  setActiveCaseId: (caseId?: string) => void
  setMode: (mode: AppMode) => void
  updateStatus: (caseId: string, status: CaseStatus, message: string) => boolean
  requestReschedule: (caseId: string, preferredDate: string, reason: string) => boolean
  saveChecklist: (caseId: string, checklist: ChecklistItem[]) => void
  attachProducts: (caseId: string, productIds: string[]) => void
  savePreparationNote: (caseId: string, note: string) => void
  saveAdvisorPlan: (caseId: string, plan: AdvisorPlan) => void
  saveRecord: (record: ServiceRecord) => void
  saveReminder: (reminder: FollowUpReminder) => void
  updateReminderStatus: (reminderId: string, status: ReminderStatus) => void
  createCustomerDemo: (input: CustomerDemoCaseInput) => ConsultationCase
  createCustomerDemoAppointment: (caseId: string, input: CustomerDemoAppointmentInput) => boolean
  deleteCustomerDemo: (caseId: string) => void
  resetCustomerDemos: () => void
  resetDemo: () => void
  dismissToast: () => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MockState>(() => repository.getState())
  const [activeCaseId, setActiveCaseId] = useState<string>()
  const [mode, setModeState] = useState<AppMode>('mock')
  const [toast, setToast] = useState<string>()
  const sync = useCallback((next: MockState, message: string) => {
    setState(next)
    setToast(message)
  }, [])

  useEffect(() => {
    const receiveStorage = (event: StorageEvent) => {
      if (event.key === 'e-life-advisor:mock-state:v1') setState(repository.reload())
    }
    window.addEventListener('storage', receiveStorage)
    return () => window.removeEventListener('storage', receiveStorage)
  }, [])

  const updateStatus = useCallback((caseId: string, status: CaseStatus, message: string) => {
    try {
      sync(repository.updateStatus(caseId, status, message), message)
      return true
    } catch (error) {
      setToast(error instanceof Error ? error.message : '狀態更新失敗')
      return false
    }
  }, [sync])

  const value = useMemo<WorkspaceContextValue>(() => ({
    state, mode, activeCaseId, toast,
    setActiveCaseId,
    setMode: (nextMode) => {
      if (nextMode === 'connected') {
        setModeState('mock')
        setToast('尚未設定受權限控管的後端與憑證，已維持 Mock 示範模式。')
      } else {
        setModeState('mock')
        setToast('已切換為 Mock 示範模式。')
      }
    },
    updateStatus,
    requestReschedule: (caseId, preferredDate, reason) => {
      try {
        sync(repository.requestReschedule(caseId, preferredDate, reason), '已記錄改期建議，尚待顧客同意。')
        return true
      } catch (error) {
        setToast(error instanceof Error ? error.message : '改期設定失敗')
        return false
      }
    },
    saveChecklist: (caseId, checklist) => sync(repository.updateChecklist(caseId, checklist), '已儲存待確認清單。'),
    attachProducts: (caseId, productIds) => sync(repository.attachProducts(caseId, productIds), '已將示範商品加入案件準備清單。'),
    savePreparationNote: (caseId, note) => sync(repository.savePreparationNote(caseId, note), '已儲存顧問準備內容。'),
    saveAdvisorPlan: (caseId, plan) => sync(repository.saveAdvisorPlan(caseId, plan), `已儲存「${plan.title}」方案。`),
    saveRecord: (record) => sync(repository.saveRecord(record), '已儲存服務紀錄，時間軸已更新。'),
    saveReminder: (reminder) => sync(repository.saveReminder(reminder), '已儲存追蹤提醒。'),
    updateReminderStatus: (reminderId, status) => sync(repository.updateReminderStatus(reminderId, status), status === 'completed' ? '已完成追蹤提醒。' : status === 'cancelled' ? '已取消追蹤提醒。' : '已恢復待處理提醒。'),
    createCustomerDemo: (input) => {
      const result = repository.createCustomerDemo(input)
      sync(result.state, `已保存需求編號 ${result.case.caseCode}；尚未建立預約。`)
      return result.case
    },
    createCustomerDemoAppointment: (caseId, input) => {
      try {
        sync(repository.createCustomerDemoAppointment(caseId, input), '已建立示範諮詢申請；未向真實門市傳送。')
        return true
      } catch (error) {
        setToast(error instanceof Error ? error.message : '建立示範申請失敗')
        return false
      }
    },
    deleteCustomerDemo: (caseId) => sync(repository.deleteCustomerDemo(caseId), '已刪除此顧客端示範需求及其本機示範申請。'),
    resetCustomerDemos: () => sync(repository.resetCustomerDemos(), '已清除本機新增的顧客端示範需求；EL-001 等預載案件未受影響。'),
    resetDemo: () => {
      sync(repository.reset(), '示範資料已重設，可重新走一次流程。')
      setActiveCaseId(undefined)
    },
    dismissToast: () => setToast(undefined),
  }), [activeCaseId, mode, state, sync, toast, updateStatus])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('useWorkspace 必須在 WorkspaceProvider 內使用')
  return context
}
