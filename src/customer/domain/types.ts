import type { CustomerDemoAnalysis, CustomerDemoFormSnapshot } from '../../types/domain'

export type CustomerForm = CustomerDemoFormSnapshot
export type AnalysisResult = CustomerDemoAnalysis

export const createBlankCustomerForm = (): CustomerForm => ({
  petTypes: [], petOther: '', petCounts: {}, aloneHours: '',
  household: [], householdOther: '', environment: [],
  painPoints: [], painOther: '', priorityPainPoint: '', scenarioNotes: '',
  dwellingType: '', dwellingOther: '', layout: '', layoutOther: '', floorConditions: [], primarySpace: '',
  areaMode: 'unknown', knownArea: '', lengthMeters: '', widthMeters: '',
  existingDevices: [], deviceOther: '', deviceDetails: '', budgetMode: 'unknown', budgetAmount: null,
})

export const pets = ['狗', '貓', '兔子', '倉鼠', '天竺鼠', '鳥類', '觀賞魚', '烏龜', '其他爬蟲類', '刺蝟', '其他']
export const aloneHoursOptions = ['幾乎沒有', '不到 2 小時', '2–4 小時', '4–6 小時', '6–8 小時', '8 小時以上', '不固定或不確定']
export const householdOptions = ['成人', '長者', '幼兒', '學齡兒童', '青少年', '其他', '不方便提供']
export const environmentOptions = ['灰塵', '花粉', '寵物毛屑／毛髮', '異味', '潮濕', '噪音', '沒有特別在意', '不確定']
export const painPointOptions = ['獨處安全', '飲水進食', '毛髮與空氣', '寵物氣味', '地板清潔', '潮濕霉味', '灰塵', '溫度舒適', '遠端查看／控制', '家電操作', '電費', '其他']
export const dwellingOptions = ['公寓（無電梯）', '華廈／電梯大樓', '透天厝', '其他', '不確定']
export const layoutOptions = ['套房／開放式', '多房間隔間', '樓中樓／多樓層', '其他', '不確定']
export const floorConditionOptions = ['門檻階梯', '雜物較多', '地毯', '房間多', '潮濕', 'Wi-Fi／插座限制', '沒有特殊情況', '不確定']
export const primarySpaceOptions = ['客廳／活動區', '臥室', '全屋', '其他／不確定']
export const deviceOptions = ['空氣清淨機', '除濕機', '掃拖機器人', '居家攝影機', '智慧插座／智慧家電', '自動餵食器', '智慧飲水機', '其他', '尚未購入', '不確定']
