import { beforeEach, describe, expect, it, vi } from 'vitest'
import { analyzeNeeds } from '../customer/domain/analyzeNeeds'
import { toAdvisorCase } from '../customer/domain/toAdvisorCase'
import { createBlankCustomerForm } from '../customer/domain/types'
import { createInitialState } from '../data/mockData'
import { LocalStorageRepository } from '../services/repository'

const memoryStorage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  }
}

const customerInput = () => {
  const form = {
    ...createBlankCustomerForm(),
    petTypes: ['貓'],
    petCounts: { 貓: 2 },
    aloneHours: '6–8 小時',
    household: ['成人'],
    environment: ['寵物毛屑／毛髮'],
    painPoints: ['毛髮與空氣'],
    priorityPainPoint: '毛髮與空氣',
    dwellingType: '華廈／電梯大樓',
    layout: '多房間隔間',
    primarySpace: '客廳／活動區',
    existingDevices: ['空氣清淨機'],
  }
  return toAdvisorCase(form, analyzeNeeds(form))
}

describe('customer demo repository handoff', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
  })

  it('migrates a v1-shaped state without discarding EL-001', () => {
    const old = createInitialState()
    delete old.schemaVersion
    localStorage.setItem('e-life-advisor:mock-state:v1', JSON.stringify(old))
    const repository = new LocalStorageRepository()
    expect(repository.getState().schemaVersion).toBe(3)
    expect(repository.getCase('EL-001')).toBeDefined()
  })

  it('saves a customer need without silently creating an appointment', () => {
    const repository = new LocalStorageRepository()
    const appointmentCount = repository.getState().appointments.length
    const created = repository.createCustomerDemo(customerInput())
    expect(created.case.source).toBe('customer_demo')
    expect(created.case.customerDemo?.appointmentRequested).toBe(false)
    expect(created.state.appointments).toHaveLength(appointmentCount)

    const withAppointment = repository.createCustomerDemoAppointment(created.case.id, { storeId: 'demo-zhongshan', preferredDate: '2026-12-01', preferredPeriod: '下午' })
    expect(withAppointment.appointments).toHaveLength(appointmentCount + 1)
    expect(withAppointment.cases.find((item) => item.id === created.case.id)?.customerDemo?.appointmentRequested).toBe(true)
  })

  it('resets only newly created customer demos and keeps preload cases', () => {
    const repository = new LocalStorageRepository()
    const created = repository.createCustomerDemo(customerInput())
    repository.createCustomerDemoAppointment(created.case.id, { storeId: 'demo-zhongshan', preferredDate: '2026-12-01', preferredPeriod: '下午' })
    const reset = repository.resetCustomerDemos()
    expect(reset.cases.some((item) => item.id === created.case.id)).toBe(false)
    expect(reset.cases.some((item) => item.caseCode === 'EL-001')).toBe(true)
    expect(reset.appointments.some((item) => item.caseId === created.case.id)).toBe(false)
  })

  it('persists reminder lifecycle changes with the related case', () => {
    const repository = new LocalStorageRepository()
    const reminder = {
      id: 'reminder-test', caseId: 'case-001', type: '使用狀況回訪' as const, dueDate: '2026-12-20', note: '確認使用狀況', status: 'pending' as const,
      createdAt: '2026-12-13T10:00:00+08:00', updatedAt: '2026-12-13T10:00:00+08:00',
    }
    repository.saveReminder(reminder)
    const completed = repository.updateReminderStatus(reminder.id, 'completed')
    expect(completed.reminders.find((item) => item.id === reminder.id)?.status).toBe('completed')
    expect(completed.activities.some((item) => item.caseId === 'case-001' && item.kind === 'reminder')).toBe(true)
  })
})
