import { describe, expect, it } from 'vitest'
import { analyzeNeeds } from '../customer/domain/analyzeNeeds'
import { createBlankCustomerForm } from '../customer/domain/types'
import { validAreaEstimate } from '../customer/domain/validation'

const formFor = (overrides: Partial<ReturnType<typeof createBlankCustomerForm>> = {}) => ({
  ...createBlankCustomerForm(),
  petTypes: ['貓'],
  petCounts: { 貓: 1 },
  aloneHours: '2–4 小時',
  painPoints: ['毛髮與空氣'],
  priorityPainPoint: '毛髮與空氣',
  existingDevices: ['尚未購入'],
  ...overrides,
})

describe('customer-side rule-based needs analysis', () => {
  it('checks an existing air purifier before recommending another purchase', () => {
    const result = analyzeNeeds(formFor({ existingDevices: ['空氣清淨機'] }))
    expect(result.recommendations.map((item) => item.id)).toContain('existing-air')
    expect(result.recommendations.map((item) => item.id)).not.toContain('air-quality')
  })

  it('adds privacy and network cautions for long-alone companion pets', () => {
    const result = analyzeNeeds(formFor({ petTypes: ['狗'], petCounts: { 狗: 1 }, aloneHours: '6–8 小時', painPoints: ['獨處安全'], priorityPainPoint: '獨處安全' }))
    const monitoring = result.recommendations.find((item) => item.id === 'monitoring')
    expect(monitoring?.limitation).toContain('不能取代照護')
    expect(monitoring?.staffQuestion).toContain('Wi-Fi')
  })

  it('does not apply companion-pet monitoring language to fish and reptiles', () => {
    const result = analyzeNeeds(formFor({ petTypes: ['觀賞魚', '其他爬蟲類'], petCounts: { 觀賞魚: 2, 其他爬蟲類: 1 }, aloneHours: '8 小時以上', painPoints: ['獨處安全'], priorityPainPoint: '獨處安全' }))
    expect(result.recommendations.map((item) => item.id)).toContain('environment-check')
    expect(result.recommendations.map((item) => item.id)).not.toContain('monitoring')
  })

  it('flags unknown space and budget instead of inventing compatibility or prices', () => {
    const result = analyzeNeeds(formFor({ areaMode: 'unknown', budgetMode: 'unknown' }))
    expect(result.informationGaps.join(' ')).toContain('實際主要使用空間')
    expect(result.informationGaps.join(' ')).toContain('總預算尚未決定')
  })

  it('calculates a 5m by 4m space as approximately 6.1 ping', () => {
    const form = formFor({ areaMode: 'dimensions', lengthMeters: '5', widthMeters: '4' })
    expect(validAreaEstimate(form)).toBeCloseTo(6.049, 2)
    expect(analyzeNeeds(form).areaEstimate).toBe(6.1)
  })
})
