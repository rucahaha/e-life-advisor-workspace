import { BookOpenCheck, Check, ChevronDown, CircleAlert, GitCompareArrows, Lightbulb, PackagePlus, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useWorkspace } from '../app/WorkspaceContext'
import { EmptyState, SourceLabel } from '../components/ui'
import { buildComparisonSummary, getProductFit, knowledgeTopics } from '../services/advisorService'
import type { ProductCategory } from '../types/domain'
import { formatMoney } from '../utils/format'

const categories: Array<ProductCategory | 'all'> = ['all', '空氣品質', '地板清潔', '居家監控', '智慧照明', '智慧生活']
type ProductTab = 'catalog' | 'compare' | 'knowledge'

export function ProductKnowledge() {
  const { state, activeCaseId, setActiveCaseId, attachProducts } = useWorkspace()
  const [params] = useSearchParams()
  const [tab, setTab] = useState<ProductTab>('catalog')
  const activeCase = state.cases.find((item) => item.caseCode === params.get('case')) ?? state.cases.find((item) => item.id === activeCaseId)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ProductCategory | 'all'>('all')
  const [budget, setBudget] = useState<'all' | 'under5000' | '5000to10000' | 'over10000'>('all')
  const [knowledgeCategory, setKnowledgeCategory] = useState<ProductCategory | 'all'>('all')
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => { if (activeCase) setActiveCaseId(activeCase.id) }, [activeCase, setActiveCaseId])
  const products = useMemo(() => state.products.filter((product) => {
    const content = [product.brand, product.model, product.category, ...product.features].join(' ').toLowerCase()
    const price = product.priceTwd ?? Infinity
    return (!query || content.includes(query.toLowerCase())) && (category === 'all' || product.category === category) && (budget === 'all' || (budget === 'under5000' && price < 5000) || (budget === '5000to10000' && price >= 5000 && price <= 10000) || (budget === 'over10000' && price > 10000))
  }), [budget, category, query, state.products])
  const selectedProducts = state.products.filter((product) => selected.includes(product.id))
  const knowledge = knowledgeTopics.filter((topic) => knowledgeCategory === 'all' || topic.category === knowledgeCategory)
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current)
  const attach = () => { if (activeCase && selected.length) attachProducts(activeCase.id, selected) }

  return <div className="page">
    <div className="page-heading"><div><span className="eyebrow">PRODUCTS & KNOWLEDGE</span><h1>商品與知識查詢</h1><p>示範商品、比較與知識工具；價格、庫存、保固均非即時官方資訊。</p></div><SourceLabel /></div>
    {activeCase ? <section className="case-context"><div><span>正在為 <strong>{activeCase.caseCode}</strong> 準備方案</span><p>{activeCase.needs.painPoints.join('、')}・預算 {activeCase.needs.budgetRange}</p></div><button className="button button--secondary" disabled={!selected.length} onClick={attach}><PackagePlus size={16} />加入 {selected.length} 件到案件</button></section> : <section className="inline-notice"><CircleAlert size={16} />尚未選擇案件。可先查閱示範知識與商品，但不能判定個案適合度。</section>}
    <nav className="page-tabs" aria-label="商品與知識功能"><button className={tab === 'catalog' ? 'is-active' : ''} onClick={() => setTab('catalog')}>商品查詢</button><button className={tab === 'compare' ? 'is-active' : ''} onClick={() => setTab('compare')}>商品比較 {selected.length ? `(${selected.length})` : ''}</button><button className={tab === 'knowledge' ? 'is-active' : ''} onClick={() => setTab('knowledge')}>知識庫／常見問題</button></nav>
    {tab === 'catalog' && <><section className="filter-bar"><label><Search size={16} /><span className="sr-only">搜尋商品</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="品牌、型號、關鍵字" /></label><label><SlidersHorizontal size={16} /><span className="sr-only">類別篩選</span><select value={category} onChange={(event) => setCategory(event.target.value as ProductCategory | 'all')}>{categories.map((item) => <option key={item} value={item}>{item === 'all' ? '所有類別' : item}</option>)}</select></label><label><ChevronDown size={16} /><span className="sr-only">預算篩選</span><select value={budget} onChange={(event) => setBudget(event.target.value as typeof budget)}><option value="all">所有示範價</option><option value="under5000">5,000 以下</option><option value="5000to10000">5,000–10,000</option><option value="over10000">10,000 以上</option></select></label><span className="selection-count">已選 {selected.length}/3 項比較</span></section><section className="product-grid">{products.length ? products.map((product) => { const fit = getProductFit(product, activeCase); return <article className={`product-card ${selected.includes(product.id) ? 'product-card--selected' : ''}`} key={product.id}><div className="product-card__top"><span>{product.category}</span><label className="compare-check"><input type="checkbox" checked={selected.includes(product.id)} disabled={!selected.includes(product.id) && selected.length >= 3} onChange={() => toggle(product.id)} /><span>{selected.includes(product.id) ? '已加入比較' : '加入比較'}</span></label></div><h2>{product.brand}<br /><strong>{product.model}</strong></h2><p className="price">{formatMoney(product.priceTwd)} <small>示範價</small></p><ul>{product.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul><p className={`fit-label fit-label--${fit.label === '優先比較' ? 'good' : fit.label === '可評估' ? 'neutral' : 'warning'}`}>{fit.label}：{fit.reason}</p><div className="product-card__meta"><SourceLabel source={product.sourceType} /><small>最近標示：{product.lastVerifiedAt || '未提供'}</small></div><p className="inventory-note">庫存：{product.inventoryNote || '尚未提供'}</p></article> }) : <EmptyState title="找不到相符商品" body="請清除部分篩選條件或改用較短的關鍵字。" />}</section></>}
    {tab === 'compare' && <section className="panel compare-workspace"><div className="panel__heading"><div><span className="eyebrow"><GitCompareArrows size={13} />最多三項</span><h2>智慧商品比較</h2><p>依目前案件的需求、預算、環境與既有設備給出規則式示範判讀。</p></div>{activeCase && <button className="button button--secondary button--compact" disabled={!selected.length} onClick={attach}><PackagePlus size={15} />加入案件準備清單</button>}</div>{selectedProducts.length ? <><p className="comparison-summary"><Lightbulb size={16} />{buildComparisonSummary(selectedProducts, activeCase)}</p><div className="data-table-wrap"><table className="smart-compare-table"><thead><tr><th>比較欄位</th>{selectedProducts.map((product) => <th key={product.id}>{product.model}</th>)}</tr></thead><tbody><tr><th>示範價格</th>{selectedProducts.map((product) => <td key={product.id}>{formatMoney(product.priceTwd)}</td>)}</tr><tr><th>適用坪數／空間</th>{selectedProducts.map((product) => <td key={product.id}>{getProductFit(product, activeCase).area}</td>)}</tr><tr><th>功能特色</th>{selectedProducts.map((product) => <td key={product.id}>{product.features.join('、')}</td>)}</tr><tr><th>推薦原因</th>{selectedProducts.map((product) => <td key={product.id}>{getProductFit(product, activeCase).reason}</td>)}</tr><tr><th>可能不適合</th>{selectedProducts.map((product) => <td key={product.id}>{getProductFit(product, activeCase).notSuitable}</td>)}</tr><tr><th>維護／使用成本</th>{selectedProducts.map((product) => <td key={product.id}>{getProductFit(product, activeCase).maintenance}</td>)}</tr><tr><th>操作</th>{selectedProducts.map((product) => <td key={product.id}><button className="text-button text-button--danger" onClick={() => toggle(product.id)}>移出比較</button></td>)}</tr></tbody></table></div></> : <EmptyState title="尚未選擇比較商品" body="到「商品查詢」勾選 1–3 項示範商品後，再回到這裡比較。" />}</section>}
    {tab === 'knowledge' && <section className="knowledge-library"><div className="knowledge-category-filter">{categories.map((item) => <button key={item} className={knowledgeCategory === item ? 'is-active' : ''} onClick={() => setKnowledgeCategory(item)}>{item === 'all' ? '全部主題' : item}</button>)}</div><p className="inline-notice"><BookOpenCheck size={16} />以下為本站整理的示範知識，不是全國電子官方內部培訓內容。</p><div className="knowledge-topic-grid">{knowledge.map((topic) => <article className="panel" key={topic.id}><span className="tag">{topic.category}</span><h2>{topic.title}</h2><p>{topic.plain}</p><section className="thirty-second"><strong>30 秒商品重點</strong><p>{topic.thirtySeconds}</p></section><details><summary>常見問題：{topic.faq}</summary><p>{topic.answer}</p></details></article>)}</div></section>}
  </div>
}
