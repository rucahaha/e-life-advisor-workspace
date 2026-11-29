import { ArrowRight, CheckCircle2, ClipboardCopy, Store } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCustomer } from '../CustomerContext'

export function AppointmentResult() {
  const { savedCase } = useCustomer()
  const [copied, setCopied] = useState(false)
  if (!savedCase) return <section className="customer-page customer-container customer-empty"><h1>找不到示範申請</h1><Link className="customer-cta" to="/customer/my-needs">查看我的需求</Link></section>
  const copy = async () => { try { await navigator.clipboard.writeText(savedCase.caseCode); setCopied(true) } catch { window.prompt('請複製需求編號：', savedCase.caseCode) } }
  return <section className="customer-page customer-container result-confirmation"><CheckCircle2 size={48} /><span className="customer-kicker">DEMO REQUEST CREATED</span><h1>示範申請已建立</h1><p>需求編號 <strong>{savedCase.caseCode}</strong> 已儲存在目前瀏覽器，狀態為「待示範處理」。這不是預約成功，也沒有向真實門市傳送。</p><div className="demo-code"><code>{savedCase.caseCode}</code><button className="customer-plain-button" onClick={copy}><ClipboardCopy size={16} />{copied ? '已複製' : '複製編號'}</button></div><div className="customer-actions"><Link className="customer-cta" to="/customer/my-needs">查看我的需求 <ArrowRight size={17} /></Link><Link className="customer-secondary" to="/advisor/appointments"><Store size={17} />到店員端查看交接</Link></div><p className="customer-hint">同一瀏覽器中，店員端的示範狀態更新會出現在「我的需求」。</p></section>
}
