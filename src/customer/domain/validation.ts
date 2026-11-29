import type { CustomerForm } from './types'

export type FormErrors = Record<string, string>

const exclusive = new Set(['沒有特別在意', '沒有特殊情況', '尚未購入', '不確定'])

const hasText = (text: string) => Boolean(text.trim())

export const toggleChoice = (items: string[], value: string, mutuallyExclusive: string[] = []): string[] => {
  if (items.includes(value)) return items.filter((item) => item !== value)
  if (mutuallyExclusive.includes(value)) return [value]
  return [...items.filter((item) => !mutuallyExclusive.includes(item)), value]
}

export const validAreaEstimate = (form: CustomerForm): number | undefined => {
  if (form.areaMode === 'dimensions') {
    const length = Number(form.lengthMeters)
    const width = Number(form.widthMeters)
    return length > 0 && width > 0 ? length * width / 3.305785 : undefined
  }
  if (form.areaMode === 'known') {
    const values = form.knownArea.split(/[~～\-－至]/).map((value) => Number(value.trim())).filter((value) => value > 0)
    return values.length ? values.reduce((total, value) => total + value, 0) / values.length : undefined
  }
  return undefined
}

const validateOther = (selected: string[], other: string, field: string, errors: FormErrors) => {
  if (selected.includes('其他') && !hasText(other)) errors[field] = '選擇「其他」後，請用簡短文字說明。'
}

export const validateStep = (step: number, form: CustomerForm): FormErrors => {
  const errors: FormErrors = {}
  if (step === 1) {
    if (!form.petTypes.length) errors.petTypes = '請至少選擇一種寵物。'
    validateOther(form.petTypes, form.petOther, 'petOther', errors)
    for (const pet of form.petTypes) if (!Number.isInteger(form.petCounts[pet]) || form.petCounts[pet] < 1) errors.petCounts = '每一種已選寵物都需要填寫至少 1 隻。'
    if (!form.aloneHours) errors.aloneHours = '請選擇大約的獨處時間。'
  }
  if (step === 2) {
    if (!form.household.length) errors.household = '請選擇家庭組成，或選擇不方便提供。'
    validateOther(form.household, form.householdOther, 'householdOther', errors)
    if (!form.environment.length) errors.environment = '請選擇至少一項環境因素，或選擇不確定。'
  }
  if (step === 3) {
    if (!form.painPoints.length) errors.painPoints = '請至少選擇一項生活困擾。'
    validateOther(form.painPoints, form.painOther, 'painOther', errors)
    if (!form.priorityPainPoint || !form.painPoints.includes(form.priorityPainPoint)) errors.priorityPainPoint = '請從已選困擾中選擇一項最優先改善。'
  }
  if (step === 4) {
    if (!form.dwellingType) errors.dwellingType = '請選擇建築類型。'
    if (form.dwellingType === '其他' && !hasText(form.dwellingOther)) errors.dwellingOther = '請說明建築類型。'
    if (!form.layout) errors.layout = '請選擇空間格局。'
    if (form.layout === '其他' && !hasText(form.layoutOther)) errors.layoutOther = '請說明空間格局。'
    if (!form.primarySpace) errors.primarySpace = '請選擇主要改善空間。'
    if ((form.areaMode === 'known' || form.areaMode === 'dimensions') && !validAreaEstimate(form)) errors.area = form.areaMode === 'known' ? '請輸入正數坪數或正數區間。' : '長、寬都需要是大於 0 的公尺數字。'
  }
  if (step === 5) {
    if (!form.existingDevices.length) errors.existingDevices = '請選擇既有設備，或選擇尚未購入／不確定。'
    validateOther(form.existingDevices, form.deviceOther, 'deviceOther', errors)
    if (!['amount', 'above', 'unknown'].includes(form.budgetMode)) errors.budgetMode = '請選擇預算狀態。'
    if (form.budgetMode === 'amount' && (!form.budgetAmount || form.budgetAmount < 1000 || form.budgetAmount > 30000)) errors.budgetAmount = '請設定 NT$1,000 至 30,000 的總預算。'
  }
  return errors
}

export const isExclusiveChoice = (value: string) => exclusive.has(value)
