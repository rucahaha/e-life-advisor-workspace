import { ArrowLeft, CalendarDays, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCustomer } from '../CustomerContext'
import { taipeiDay } from '../../utils/format'

export function CustomerAppointment() {
  const { savedCase, createAppointment } = useCustomer()
  const navigate = useNavigate()
  const [storeId, setStoreId] = useState('demo-zhongshan')
  const [date, setDate] = useState(taipeiDay(1))
  const [period, setPeriod] = useState('下午')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  if (!savedCase) return <section className="customer-page customer-container customer-empty"><CalendarDays size={34} /><h1>先保存需求摘要</h1><p>示範預約會連結到一筆已保存的本機需求，不會收集聯絡資訊。</p><Link className="customer-cta" to="/customer/result">回到生活建議</Link></section>
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (date < taipeiDay()) { setError('偏好日期不能早於今天。'); return } if (createAppointment({ storeId, preferredDate: date, preferredPeriod: period, note })) navigate('/customer/appointment/result') }
  return <section className="customer-page customer-container"><div className="customer-page__heading"><div><span className="customer-kicker">DEMO APPOINTMENT</span><h1>提出門市諮詢示範申請</h1><p>需求編號 <strong>{savedCase.caseCode}</strong>；這是互動展示，不會建立真實預約或通知門市。</p></div><Link className="customer-plain-button" to="/customer/result"><ArrowLeft size={15} />返回建議</Link></div><div className="appointment-layout"><form className="customer-form-card" onSubmit={submit}><div className="customer-question"><span>NON-SENSITIVE DEMO</span><h2>選擇示範偏好</h2><p>請不要輸入姓名、電話、Email、地址、訂單號碼或健康資訊。</p></div><label className="customer-field">示範門市<select value={storeId} onChange={(event) => setStoreId(event.target.value)}><option value="demo-zhongshan">示範 中山門市</option><option value="demo-banqiao">示範 板橋門市</option><option value="demo-taoyuan">示範 桃園門市</option></select></label><label className="customer-field">偏好日期<input type="date" min={taipeiDay()} value={date} onChange={(event) => setDate(event.target.value)} required /></label><fieldset><legend>偏好時段</legend><div className="budget-options"><label><input type="radio" checked={period === '上午'} onChange={() => setPeriod('上午')} />上午</label><label><input type="radio" checked={period === '下午'} onChange={() => setPeriod('下午')} />下午</label><label><input type="radio" checked={period === '晚上'} onChange={() => setPeriod('晚上')} />晚上</label></div></fieldset><label className="customer-field">諮詢主題<textarea value={`優先想討論：${savedCase.customerDemo?.analysis.primaryFocus || savedCase.needs.painPoints[0]}`} readOnly rows={2} /></label><label className="customer-field">非敏感補充備註（選填）<textarea value={note} maxLength={240} onChange={(event) => setNote(event.target.value)} placeholder="例如：希望先了解可確認的方向；請勿填真實個資。" rows={4} /></label>{error && <p className="customer-error" role="alert">{error}</p>}<button className="customer-cta" type="submit">建立示範申請</button></form><aside className="appointment-aside"><ShieldCheck size={28} /><h2>資料如何使用</h2><p>送出後只會在目前瀏覽器、目前網站的店員端建立一筆「待示範處理」項目。它不是預約成功、不是門市通知，也不會跨裝置同步。</p><p>店員端確認、準備或完成服務的狀態，會反映為此筆示範案件的本機狀態。</p></aside></div></section>
}
