import { BookOpenCheck, ExternalLink, HelpCircle, ShieldCheck, Wrench } from 'lucide-react'

const faqs = [
  ['這是正式的門市預約嗎？', '不是。建立需求只會寫入目前瀏覽器的本機資料，不會建立真實門市預約。'],
  ['為什麼要問坪數與既有設備？', '用來讓規則式分析提出需要確認的方向；不會查詢住址、建案或官方商品資料。'],
  ['需要輸入姓名或電話嗎？', '不需要，也請不要輸入。本網站只處理非敏感的生活情境與示範需求。'],
  ['保固、故障或退換貨可以在這裡處理嗎？', '不可以。本網站不建立訂單、保固倒數、維修派工或任何正式售後案件。'],
]

export function Support() {
  return <section className="customer-page customer-container">
    <div className="customer-page__heading"><div><span className="customer-kicker">GUIDES & SUPPORT</span><h1>操作教學與售後說明</h1><p>先用公開資訊確認實際產品與服務條款；本頁只提供網站中的安全指引。</p></div></div>
    <div className="support-grid">
      <section><BookOpenCheck size={27} /><h2>操作與設定前</h2><ul><li>先確認產品型號、說明書和家中網路／插座條件。</li><li>涉及攝影機時，先取得同住者同意，設定適當隱私範圍。</li><li>遇到毛孩不適、危險或健康疑慮，請優先尋求專業照護，不把設備視為替代方案。</li></ul></section>
      <section><Wrench size={27} /><h2>故障、保固與退換貨</h2><ul><li>保留購買通路提供的憑證並依實際條款處理。</li><li>不要在此輸入訂單號碼、序號或聯絡資料。</li><li>維修、保固與退換貨資格均需以正式通路及商品說明為準。</li></ul></section>
      <section><ShieldCheck size={27} /><h2>資料說明</h2><ul><li>資料只保存在同一瀏覽器和同一網站 origin。</li><li>換裝置、匿名視窗或清除瀏覽資料後，不會自動保留。</li><li>本站沒有資料庫、客服系統、真實 AI 或門市通知機制。</li></ul></section>
    </div>
    <section className="faq-section"><div><HelpCircle size={23} /><h2>常見問題</h2></div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
    <section className="official-link"><ExternalLink size={23} /><div><strong>前往正式資訊前請留意</strong><p>以下連結會離開本站並開啟官方網站；商品價格、庫存、保固和服務請以官方最新資訊為準。</p></div><a href="https://www.elifemall.com.tw/" target="_blank" rel="noreferrer">開啟全國電子官方網站 <ExternalLink size={15} /></a></section>
  </section>
}
