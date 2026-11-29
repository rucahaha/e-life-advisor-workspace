import type { CustomerDemoRecommendation } from '../../types/domain'
import { validAreaEstimate } from './validation'
import type { AnalysisResult, CustomerForm } from './types'

const has = (form: CustomerForm, ...values: string[]) => values.some((value) => form.painPoints.includes(value))
const owns = (form: CustomerForm, value: string) => form.existingDevices.includes(value)
const longAlone = (value: string) => ['4–6 小時', '6–8 小時', '8 小時以上'].includes(value)
const companionPet = (form: CustomerForm) => form.petTypes.some((pet) => ['狗', '貓'].includes(pet))

const recommendation = (id: string, title: string, category: string, reason: string, limitation: string, staffQuestion: string): CustomerDemoRecommendation => ({ id, title, category, reason, limitation, staffQuestion })

export const analyzeNeeds = (form: CustomerForm): AnalysisResult => {
  const recommendations: CustomerDemoRecommendation[] = []
  const area = validAreaEstimate(form)
  const informationGaps: string[] = []
  const primaryFocus = form.priorityPainPoint || '生活需求待確認'
  const priorityReason: Record<string, string> = {
    '毛髮與空氣': '你把毛髮與空氣列為第一優先，且環境與既有設備狀態都會影響改善方式。',
    '獨處安全': '你把獨處安全列為第一優先；先確認獨處時長、空間與照護安排，比直接購買設備更重要。',
    '地板清潔': '你把地板清潔列為第一優先，空間動線、門檻、地毯與寵物活動範圍會影響合適做法。',
    '潮濕霉味': '你把潮濕霉味列為第一優先，先確認發生空間、濕度與通風情況再評估改善。',
  }

  if (has(form, '毛髮與空氣', '寵物氣味', '灰塵')) {
    if (owns(form, '空氣清淨機')) {
      recommendations.push(recommendation('existing-air', '先檢查既有空氣清淨機', '既有設備檢查', '已填答有空氣清淨機，應先確認濾網、適用空間與目前狀態，避免重複購買。', '未確認型號與效能前，不宣稱可解決異味、過敏或醫療問題。', '目前機型、濾網更換時間與主要使用空間是多少？'))
    } else {
      recommendations.push(recommendation('air-quality', '空氣品質與異味管理', '空氣品質', '毛髮、灰塵或氣味是目前困擾，先從主要使用空間與日常清潔習慣盤點。', '設備適用空間與耗材需求要由店員確認，不保證改善健康症狀。', '最常出現毛髮、氣味或灰塵的是哪個空間？'))
    }
  }

  if (has(form, '獨處安全', '遠端查看／控制') || (longAlone(form.aloneHours) && companionPet(form))) {
    if (companionPet(form)) recommendations.push(recommendation('monitoring', '居家查看與安全提醒比較', '居家監控', '有較長獨處時間或希望遠端查看，可比較查看、通知與隱私設定等能力。', '不能取代照護；使用前須確認網路、放置位置、影像隱私與寵物反應。', '家中 Wi-Fi、插座與可接受的影像隱私設定為何？'))
    else recommendations.push(recommendation('environment-check', '環境穩定與日常檢核', '生活環境', '非貓狗寵物的照護差異較大，先確認溫度、光照、棲地與照護頻率。', '不以貓狗餵食器或攝影機話術套用到不同物種。', '毛孩主要的環境條件與日常照護方式是什麼？'))
  }

  if (has(form, '地板清潔')) {
    if (owns(form, '掃拖機器人')) recommendations.push(recommendation('existing-cleaner', '先檢查既有掃拖設備', '既有設備檢查', '已有掃拖機器人時，先檢查避障、耗材、門檻與清潔範圍，再評估是否需要升級。', '不能僅憑「有毛髮」就判斷需購買新設備。', '既有設備型號、常卡住的位置與門檻高度為何？'))
    else recommendations.push(recommendation('floor-cleaning', '地板清潔動線規劃', '地板清潔', '地板清潔是優先困擾，門檻、地毯、雜物和房間數會影響適用方式。', '須現場或由顧問確認實際障礙與可用空間。', '是否有地毯、門檻、寵物玩具或需要避開的區域？'))
  }

  if (has(form, '潮濕霉味', '溫度舒適')) recommendations.push(recommendation('comfort', '濕度與舒適環境評估', '環境舒適', '你提到潮濕、霉味或溫度舒適，建議先釐清是哪個空間與發生時段。', '需確認通風與實際環境；不作健康或除霉保證。', '問題通常在哪個房間、什麼時間最明顯？'))
  if (!recommendations.length) recommendations.push(recommendation('needs-check', '生活情境優先順序確認', '顧問服務', '先以你選擇的優先困擾整理改善步驟，避免一次導入過多設備。', '未取得完整環境資料前不提出商品適配或價格承諾。', '最希望先改善的使用情境與可接受的改變是什麼？'))

  if (!area) informationGaps.push('確認實際主要使用空間或坪數；不以登記總坪數判斷設備適用性。')
  if (form.budgetMode === 'unknown') informationGaps.push('總預算尚未決定，先依必要性排序，不提供價格適配結論。')
  if (!form.deviceDetails.trim()) informationGaps.push('補充既有設備的品牌、型號或使用狀況，以免重複購買。')
  if (form.floorConditions.includes('Wi-Fi／插座限制')) informationGaps.push('確認 Wi-Fi 覆蓋與插座位置，避免把連線條件當成已知事實。')

  return { primaryFocus, primaryReason: priorityReason[primaryFocus] || '這是你選擇的優先改善方向；顧問會再確認使用情境和限制。', recommendations: recommendations.slice(0, 4), informationGaps, ...(area ? { areaEstimate: Math.round(area * 10) / 10 } : {}) }
}
