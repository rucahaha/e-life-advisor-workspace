import { ArrowRight, ClipboardCheck, MessageSquareText, PackageSearch, ShieldCheck, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ExperiencePortal() {
  return <main className="portal">
    <header className="portal__nav">
      <div className="brand"><span className="brand__mark">E</span><span><strong>E-Life Advisor</strong><small>智慧生活服務</small></span></div>
      <Link className="button button--secondary" to="/advisor/dashboard">進入店員工作台</Link>
    </header>
    <section className="portal__hero">
      <div>
        <span className="eyebrow">SMART LIVING SERVICE</span>
        <h1>E-Life｜智慧生活<br /><em>顧問服務平台</em></h1>
        <p>在同一個網站把顧客生活診斷、諮詢交接與店員準備連起來。資料僅保存在目前瀏覽器。</p>
        <div className="portal__hero-actions"><Link className="button" to="/customer">開啟顧客體驗 <ArrowRight size={16} /></Link><Link className="button button--secondary" to="/advisor/dashboard">體驗店員工作台 <ArrowRight size={16} /></Link></div>
      </div>
      <div className="portal__signal" aria-label="服務流程圖"><span>顧客需求</span><i /><span>店員準備</span><i /><span>服務延續</span></div>
    </section>
    <section className="portal__cards" aria-label="體驗入口">
      <Link className="entry-card entry-card--customer" to="/customer"><div className="entry-card__icon"><UsersRound /></div><span>顧客體驗入口</span><h2>從生活情境開始<br />完成需求診斷</h2><p>五步驟整理毛孩家庭需求，得到規則式分析與可保存的需求編號。</p><strong>前往顧客端 <ArrowRight size={16} /></strong></Link>
      <Link className="entry-card entry-card--advisor" to="/advisor/dashboard"><div className="entry-card__icon"><ClipboardCheck /></div><span>店員工作入口</span><h2>看懂需求、準備方案<br />留下服務紀錄</h2><p>可查看同一瀏覽器由顧客端建立的案件，也保留 EL-001 預載流程。</p><strong>進入店員工作台 <ArrowRight size={16} /></strong></Link>
    </section>
    <section className="journey">
      <div><span className="eyebrow">SERVICE JOURNEY</span><h2>建議體驗順序</h2><p>可完整走一次同瀏覽器的顧客端到店員端交接，也可從 EL-001 快速查看工作台。</p><Link className="text-button" to="/advisor/customers?case=EL-001">快速開啟 EL-001 <ArrowRight size={15} /></Link></div>
      <ol>
        <li><b>01</b><div><UsersRound /><strong>顧客診斷</strong><span>完成生活情境與需求盤點</span></div></li>
        <li><b>02</b><div><ClipboardCheck /><strong>需求交接</strong><span>保存需求或提出諮詢申請</span></div></li>
        <li><b>03</b><div><PackageSearch /><strong>店員 AI 事前準備</strong><span>摘要需求、補問資訊、比較商品</span></div></li>
        <li><b>04</b><div><MessageSquareText /><strong>諮詢與服務紀錄</strong><span>確認方案、保留追蹤事項</span></div></li>
      </ol>
    </section>
    <section className="portal__notice"><ShieldCheck size={28} /><div><strong>本站使用本機示範資料，非全國電子官方服務。</strong><p>顧客端與店員端會在同一網站、同一瀏覽器的 localStorage 交接；沒有資料庫、跨裝置同步、真實 AI 或真實門市通知。請只使用虛構示範資料。</p></div></section>
  </main>
}
