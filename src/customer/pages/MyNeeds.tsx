import { CalendarDays, ClipboardCopy, ExternalLink, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace } from '../../app/WorkspaceContext'
import { useCustomer } from '../CustomerContext'
import type { CaseStatus, ConsultationCase } from '../../types/domain'

const statusLabel: Record<CaseStatus, string> = { requested: '待示範處理', confirmed: '示範店員已確認', preparing: '示範店員準備中', prepared: '示範店員準備完成', served: '示範服務完成', closed: '示範案件已結束', cancelled: '示範申請已取消', reschedule_requested: '示範店員提出改期', unreachable: '示範待補充資訊' }

function DemoNeedCard({ item }: { item: ConsultationCase }) {
  const { deleteCustomerDemo } = useCustomer()
  const [copied, setCopied] = useState(false)
  const appointment = item.customerDemo?.appointmentRequested
  const copy = async () => { try { await navigator.clipboard.writeText(item.caseCode); setCopied(true) } catch { window.prompt('請複製需求編號：', item.caseCode) } }
  const remove = () => { if (window.confirm(`刪除 ${item.caseCode} 與相關本機示範申請？此操作無法復原。`)) deleteCustomerDemo(item.id) }
  return <article className="need-card"><div className="need-card__top"><div><span>{appointment ? '示範諮詢已提出' : '已保存需求，尚未預約'}</span><h2>{item.caseCode}</h2></div><span className={`demo-status demo-status--${item.status}`}>{statusLabel[item.status]}</span></div><p className="need-card__focus"><strong>優先改善：</strong>{item.customerDemo?.analysis.primaryFocus || item.needs.painPoints[0]}</p><dl><div><dt>毛孩</dt><dd>{item.needs.petTypes.join('、')} {item.needs.petCount ? `${item.needs.petCount} 隻` : ''}</dd></div><div><dt>總預算</dt><dd>{item.needs.budgetRange}</dd></div><div><dt>店員交接</dt><dd>{appointment ? '已建立同瀏覽器示範預約' : '尚未建立預約'}</dd></div></dl>{item.customerDemo?.appointmentNote && <p className="customer-hint">備註：{item.customerDemo.appointmentNote}</p>}<div className="need-card__actions"><button className="customer-plain-button" onClick={copy}><ClipboardCopy size={15} />{copied ? '已複製' : '複製編號'}</button>{appointment && <Link className="customer-plain-button" to="/advisor/appointments"><ExternalLink size={15} />查看店員示範狀態</Link>}<button className="customer-plain-button customer-plain-button--danger" onClick={remove}><Trash2 size={15} />刪除</button></div><p className="customer-local-note">{statusLabel[item.status]}是示範店員操作狀態，只在此瀏覽器保存，並不代表官方已受理。</p></article>
}

export function MyNeeds() {
  const { state } = useWorkspace()
  const { resetCustomerDemos } = useCustomer()
  const items = state.cases.filter((item) => item.source === 'customer_demo')
  const reset = () => { if (window.confirm('清除所有本機顧客端示範需求與示範申請？EL-001 等預載案件不會刪除。')) resetCustomerDemos() }
  return <section className="customer-page customer-container"><div className="customer-page__heading"><div><span className="customer-kicker">MY LOCAL DEMOS</span><h1>我的需求與預約示範紀錄</h1><p>這些資料只存在目前瀏覽器的此網站；重新整理仍可查看，但無法跨瀏覽器或裝置同步。</p></div>{items.length > 0 && <button className="customer-plain-button customer-plain-button--danger" onClick={reset}><RefreshCw size={15} />重設顧客端示範</button>}</div>{items.length ? <div className="need-card-list">{items.map((item) => <DemoNeedCard item={item} key={item.id} />)}</div> : <section className="customer-empty"><CalendarDays size={34} /><h2>還沒有保存任何需求</h2><p>完成五步生活診斷後，可以只保存需求編號，或再提出示範諮詢申請。</p><Link className="customer-cta" to="/customer/diagnosis">開始生活診斷</Link></section>}<section className="customer-disclaimer"><CalendarDays size={23} /><div><strong>如何看示範狀態？</strong><p>建立示範申請後，在相同瀏覽器開啟店員端即可確認、準備與完成服務；這些變更會回到本頁顯示，但不是實際門市狀態。</p></div></section></section>
}
