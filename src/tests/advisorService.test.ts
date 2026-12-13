import { describe, expect, it } from 'vitest'
import { createInitialState } from '../data/mockData'
import { buildNeedBrief, createAdvisorPlans, getProductFit } from '../services/advisorService'

describe('advisor workspace rules', () => {
  const initial = createInitialState()
  const el001 = initial.cases.find((item) => item.caseCode === 'EL-001')!
  const el002 = initial.cases.find((item) => item.caseCode === 'EL-002')!

  it('keeps customer facts separate from follow-up questions', () => {
    const brief = buildNeedBrief(el001)
    expect(brief.provided.some((item) => item.label === '預算' && item.value.includes('3,000'))).toBe(true)
    expect(brief.questions).toHaveLength(3)
    expect(brief.inferences).toHaveLength(6)
    expect(brief.gaps.join(' ')).toContain('既有空氣清淨機')
  })

  it('flags products that overlap with an existing device', () => {
    const purifier = initial.products.find((item) => item.id === 'prod-01')!
    const fit = getProductFit(purifier, el001)
    expect(fit.duplicateCheck).toBe(true)
    expect(fit.notSuitable).toContain('重複')
  })

  it('builds editable plans from existing demo products only', () => {
    const plans = createAdvisorPlans(el002, initial.products)
    expect(plans).toHaveLength(3)
    expect(plans.every((plan) => plan.productIds.every((id) => initial.products.some((product) => product.id === id)))).toBe(true)
    expect(plans[0].totalTwd).toBeGreaterThanOrEqual(0)
  })
})
