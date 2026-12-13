import type { AdvisorPlan, AdvisorPlanKind, ConsultationCase, Product, ProductCategory } from '../types/domain'

const categoryLabels: Record<ProductCategory, string> = {
  空氣品質: '空氣品質', 地板清潔: '地板清潔', 居家監控: '居家查看', 智慧照明: '智慧照明', 智慧生活: '智慧生活',
}

const productArea = (product: Product) => product.specs.適用空間 || '需確認適用空間'
const parseBudgetMax = (budget: string) => {
  const values = [...budget.matchAll(/\d{1,3}(?:,\d{3})*/g)].map((item) => Number(item[0].replaceAll(',', '')))
  if (!values.length || budget.includes('未定')) return undefined
  return Math.max(...values)
}

const categoryAlreadyOwned = (category: ProductCategory, devices: string[]) => {
  const source = devices.join('、')
  if (category === '空氣品質') return source.includes('空氣清淨')
  if (category === '地板清潔') return source.includes('掃拖') || source.includes('掃地') || source.includes('吸塵')
  if (category === '居家監控') return source.includes('攝影機') || source.includes('監控')
  if (category === '智慧照明') return source.includes('照明') || source.includes('燈')
  return source.includes('智慧插座') || source.includes('智慧家電')
}

const categoryNeedScore = (category: ProductCategory, pains: string[]) => {
  const text = pains.join('、')
  if (category === '空氣品質') return /毛髮|空氣|異味|灰塵|悶味/.test(text) ? 34 : 7
  if (category === '地板清潔') return /地板|清潔|清掃|毛髮/.test(text) ? 34 : 7
  if (category === '居家監控') return /安全|查看|遠端|夜間/.test(text) ? 34 : 7
  if (category === '智慧照明') return /照明|夜間|操作/.test(text) ? 34 : 7
  return /操作|整合|遠端|電費/.test(text) ? 30 : 8
}

export interface ProductFit {
  score: number
  label: '優先比較' | '可評估' | '暫不優先'
  reason: string
  notSuitable: string
  maintenance: string
  area: string
  duplicateCheck: boolean
}

export const getProductFit = (product: Product, item?: ConsultationCase): ProductFit => {
  const maintenance: Record<ProductCategory, string> = {
    空氣品質: '濾網與耗材週期需依實際型號確認',
    地板清潔: '集塵、刷具與拖布等耗材需持續整理',
    居家監控: '需確認網路、儲存選項與隱私設定',
    智慧照明: '需確認燈座／開關相容性與網路條件',
    智慧生活: '需確認可相容裝置與家庭設定習慣',
  }
  if (!item) return { score: 50, label: '可評估', reason: '尚未選擇案件，請先以生活情境、預算和既有設備確認。', notSuitable: '缺少案件資料，不能判定適合度。', maintenance: maintenance[product.category], area: productArea(product), duplicateCheck: false }
  let score = categoryNeedScore(product.category, item.needs.painPoints)
  const budget = parseBudgetMax(item.needs.budgetRange)
  const duplicateCheck = categoryAlreadyOwned(product.category, item.needs.existingDevices)
  const price = product.priceTwd ?? 0
  if (budget === undefined) score += 4
  else if (price <= budget) score += 18
  else score -= 22
  if (duplicateCheck) score -= 25
  const label = score >= 45 ? '優先比較' : score >= 24 ? '可評估' : '暫不優先'
  const reason = duplicateCheck
    ? `已有相近設備，先確認型號、狀態與${categoryLabels[product.category]}需求是否真的不足。`
    : `${categoryLabels[product.category]}與「${item.needs.painPoints[0] || '目前困擾'}」的情境可先比較；示範價 ${product.priceTwd ? `NT$${product.priceTwd.toLocaleString('zh-TW')}` : '未提供'}。`
  const notSuitable = duplicateCheck
    ? '現有設備若仍可用，直接添購可能重複。'
    : budget !== undefined && price > budget ? '單品示範價已高於案件目前預算上限。' : '仍需確認實際空間、相容性、庫存與保固條款。'
  return { score, label, reason, notSuitable, maintenance: maintenance[product.category], area: productArea(product), duplicateCheck }
}

export interface NeedBrief {
  provided: Array<{ label: string; value: string }>
  inferences: string[]
  gaps: string[]
  questions: string[]
}

export const buildNeedBrief = (item: ConsultationCase): NeedBrief => {
  const provided = [
    { label: '主要困擾', value: item.needs.painPoints.join('、') || '尚未提供' },
    { label: '預算', value: item.needs.budgetRange || '尚未提供' },
    { label: '居住環境', value: item.needs.housingType || '尚未提供' },
    { label: '既有設備', value: item.needs.existingDevices.join('、') || '尚未提供' },
    { label: '獨處／使用情境', value: item.needs.aloneHours || '尚未提供' },
  ]
  const hasAirConcern = item.needs.painPoints.some((pain) => /毛髮|空氣|異味/.test(pain))
  const hasRemoteConcern = item.needs.painPoints.some((pain) => /安全|查看|遠端/.test(pain))
  const hasCleaningConcern = item.needs.painPoints.some((pain) => /地板|清潔|清掃|毛髮/.test(pain))
  const inferences = [
    hasAirConcern ? '空氣、異味或毛髮可能是優先切入點；先確認發生的位置與頻率，再決定是否比較設備。' : '先從顧客列出的生活困擾與使用優先順序開始，不自行預設產品類別。',
    hasCleaningConcern ? '可先檢視日常清潔流程、地板動線與障礙物，再判斷是否需要設備協助。' : '尚未明確提到例行清潔困難，不必急著導向清潔類產品。',
    hasRemoteConcern ? '可能會關注居家查看或提醒；須再確認網路、擺放位置與隱私條件。' : '尚未發現明確的遠端查看需求，不應自行假設。',
    item.needs.existingDevices.length ? `已列出 ${item.needs.existingDevices.join('、')}；先確認型號與使用狀態，避免重複購買。` : '尚未盤點既有設備；商品比較前應先確認家中現有工具與使用狀況。',
    item.needs.aloneHours ? `「${item.needs.aloneHours}」是可追問的使用時段；確認這段時間是否正好是困擾最明顯的時候。` : '尚未提供明確使用時段；可請顧客描述問題最常發生的時間。',
    item.needs.budgetRange.includes('未定') ? '預算尚未確定；先協助顧客排列最想改善與可延後處理的項目。' : `目前預算為 ${item.needs.budgetRange}；可先用一項主要改善方向建立比較基準。`,
  ]
  const gaps = [...item.checklist.filter((check) => !check.completed).map((check) => check.text)]
  if (!item.needs.housingType?.match(/\d/)) gaps.push('主要使用空間或適用坪數待確認')
  if (item.needs.budgetRange.includes('未定')) gaps.push('總預算與優先投入項目待確認')
  if (item.needs.existingDevices.some((device) => /待確認|未知/.test(device))) gaps.push('既有設備型號與使用狀況待確認')
  const questions = [
    `「${item.needs.painPoints[0] || '主要困擾'}」最常發生在哪個空間、什麼時間？`,
    item.needs.existingDevices.length ? '既有設備的型號、使用時間與目前不滿意的地方是什麼？' : '家中目前是否已有可延續使用的相關設備？',
    item.needs.housingType?.match(/\d/) ? '主要使用空間是否有門檻、地毯、Wi‑Fi 或插座限制？' : '主要希望改善的使用空間大約多大，是否有門檻、地毯或插座限制？',
  ]
  return { provided, inferences, gaps: [...new Set(gaps)].slice(0, 5), questions }
}

const planDefinitions: Array<{ kind: AdvisorPlanKind; title: string; count: number; description: string }> = [
  { kind: 'economy', title: '經濟型方案', count: 1, description: '以最低必要支出先處理最主要情境。' },
  { kind: 'balanced', title: '均衡型方案', count: 2, description: '在生活需求、可用功能與預算間取得平衡。' },
  { kind: 'advanced', title: '進階型方案', count: 3, description: '增加功能與延伸情境，但可能超出目前預算。' },
]

export const createAdvisorPlans = (item: ConsultationCase, products: Product[]): AdvisorPlan[] => {
  const budget = parseBudgetMax(item.needs.budgetRange)
  const ranked = products
    .map((product) => ({ product, fit: getProductFit(product, item) }))
    .filter(({ fit }) => !fit.duplicateCheck && fit.score >= 18)
    .sort((a, b) => b.fit.score - a.fit.score || (a.product.priceTwd ?? Infinity) - (b.product.priceTwd ?? Infinity))
  return planDefinitions.map((definition) => {
    const picked = ranked.slice(0, definition.count).map(({ product }) => product)
    const totalTwd = picked.reduce((sum, product) => sum + (product.priceTwd ?? 0), 0)
    const limitations = [
      ...(picked.length ? picked.map((product) => `${product.model}：${getProductFit(product, item).notSuitable}`) : ['目前沒有足夠的示範商品可安全對應此案件，請先補齊需求。']),
      ...(budget !== undefined && totalTwd > budget ? ['示範總價高於案件目前預算，需先確認可接受範圍。'] : []),
      ...(item.needs.existingDevices.length ? ['既有設備應先確認可否延續使用，避免重複購買。'] : []),
    ]
    return {
      id: `plan-${definition.kind}-${item.id}`,
      kind: definition.kind,
      title: definition.title,
      productIds: picked.map((product) => product.id),
      totalTwd,
      rationale: `${definition.description}${picked.length ? ` 以 ${picked.map((product) => product.model).join('、')} 作為示範比較組合。` : ''}`,
      limitations,
      staffNote: '',
      selectedAt: '',
    }
  })
}

export const buildComparisonSummary = (products: Product[], item?: ConsultationCase) => {
  if (!products.length) return '尚未選擇商品；先勾選 1–3 項示範商品再比較。'
  const lines = products.map((product) => {
    const fit = getProductFit(product, item)
    return `${product.model}：${fit.label}，${fit.reason}`
  })
  return `比較摘要：${lines.join(' ')}`
}

export interface KnowledgeTopic { id: string; category: ProductCategory | 'all'; title: string; plain: string; thirtySeconds: string; faq: string; answer: string }

export const knowledgeTopics: KnowledgeTopic[] = [
  { id: 'hepa', category: '空氣品質', title: 'HEPA 等級濾網與適用坪數', plain: '濾網與空氣循環要搭配主要使用空間看；不是只看房屋總坪數，也不能保證改善過敏或健康問題。', thirtySeconds: '重點：先確認主要空間、濾網狀態與擺放位置。優點：可作為日常空氣管理的一環。限制：耗材週期與實際效果需依型號及環境確認。', faq: '養貓家庭該如何選擇空氣清淨機？', answer: '先確認毛髮、異味或灰塵主要出現的空間，再看既有設備、濾網與適用坪數；已有設備時先檢查狀態，不直接推薦重複購買。' },
  { id: 'robot', category: '地板清潔', title: '掃拖與居家動線', plain: '掃拖設備是否好用，常取決於門檻、地毯、雜物、房間數與集塵座擺放位置。', thirtySeconds: '重點：先看動線與障礙。優點：可減少例行地板清潔負擔。限制：避障、地毯與耗材整理仍需實際確認。', faq: '有寵物毛髮就一定要買掃拖機器人嗎？', answer: '不一定。應先確認現有清潔方式的困難點、地板條件與可維護程度，再決定是否比較此類產品。' },
  { id: 'monitoring', category: '居家監控', title: '遠端查看與隱私設定', plain: '居家查看可協助掌握情境，但不能取代照護；須先確認網路、擺放、同住者同意與儲存選項。', thirtySeconds: '重點：Wi‑Fi、隱私、位置。優點：可遠端查看。限制：不能取代照護，功能與儲存條款依型號確認。', faq: '攝影機可以解決毛孩獨處問題嗎？', answer: '不能直接解決。它只提供查看或提醒的可能性；毛孩照護安排與安全環境仍需由家庭自行規劃。' },
  { id: 'smart-home', category: '智慧生活', title: '智慧家庭與遠端控制', plain: '智慧家庭重點是裝置是否相容、網路穩定與家人是否容易操作，而不只是功能數量。', thirtySeconds: '重點：相容性、網路與操作習慣。優點：可整合部分設定。限制：無法保證所有既有家電都能串接。', faq: '智慧插座或智慧家電適合所有家庭嗎？', answer: '不一定。先確認既有設備、插座位置、網路條件與使用者操作意願，再做小範圍示範比較。' },
]
