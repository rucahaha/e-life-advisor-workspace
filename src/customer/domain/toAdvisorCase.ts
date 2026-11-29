import type { CustomerDemoCaseInput } from '../../services/repository'
import type { CustomerNeeds } from '../../types/domain'
import type { AnalysisResult, CustomerForm } from './types'

const withOther = (items: string[], other: string) => items.map((item) => item === '其他' && other.trim() ? `其他：${other.trim()}` : item)

const budgetLabel = (form: CustomerForm) => form.budgetMode === 'amount' && form.budgetAmount ? `總預算 NT$${form.budgetAmount.toLocaleString('zh-TW')}` : form.budgetMode === 'above' ? '總預算高於 NT$30,000' : '總預算尚未決定'

export const toAdvisorCase = (form: CustomerForm, analysis: AnalysisResult): CustomerDemoCaseInput => {
  const petTypes = withOther(form.petTypes, form.petOther)
  const painPoints = withOther(form.painPoints, form.painOther)
  const dwelling = form.dwellingType === '其他' ? `其他：${form.dwellingOther.trim()}` : form.dwellingType
  const layout = form.layout === '其他' ? `其他：${form.layoutOther.trim()}` : form.layout
  const area = analysis.areaEstimate ? `約 ${analysis.areaEstimate} 坪` : '主要使用空間待確認'
  const needs: CustomerNeeds = {
    petTypes,
    petCount: Object.values(form.petCounts).reduce((total, count) => total + count, 0),
    aloneHours: form.aloneHours,
    painPoints,
    budgetRange: budgetLabel(form),
    existingDevices: withOther(form.existingDevices, form.deviceOther),
    housingType: [dwelling, layout, area].filter(Boolean).join('／'),
    extraNotes: [form.scenarioNotes.trim(), form.deviceDetails.trim()].filter(Boolean).join('；') || undefined,
  }
  return {
    personaType: '毛孩家庭（顧客端示範）',
    needs,
    checklist: analysis.informationGaps.map((text, index) => ({ id: `customer-check-${index + 1}`, text, completed: false })),
    details: { form, analysis },
  }
}
