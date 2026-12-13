import { HeartHandshake, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import './styles/customer.css'

const links = [
  { to: '/customer', label: '首頁', end: true },
  { to: '/customer/diagnosis', label: '生活診斷' },
  { to: '/customer/my-needs', label: '我的需求' },
  { to: '/customer/support', label: '操作與售後' },
]

export function CustomerShell() {
  const [menuOpen, setMenuOpen] = useState(false)

  return <div className="customer-app">
    <header className="customer-header">
      <Link to="/customer" className="customer-brand" aria-label="E-Life 顧客服務首頁">
        <span className="customer-brand__mark">E</span>
        <span><strong>E-Life</strong><small>毛孩家庭服務</small></span>
      </Link>
      <button className="customer-menu-button" aria-label="開啟顧客端選單" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
      <nav className={`customer-nav ${menuOpen ? 'customer-nav--open' : ''}`} aria-label="顧客端主要導覽">
        <button className="customer-nav__close" aria-label="關閉選單" onClick={() => setMenuOpen(false)}><X size={20} /></button>
        {links.map((item) => <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
        <Link className="customer-cta customer-cta--small" to="/customer/diagnosis" onClick={() => setMenuOpen(false)}>開始診斷</Link>
      </nav>
      <Link className="customer-cta customer-header__cta" to="/customer/diagnosis">開始診斷</Link>
    </header>
    {menuOpen && <button className="customer-scrim" aria-label="關閉選單" onClick={() => setMenuOpen(false)} />}
    <main><Outlet /></main>
    <footer className="customer-footer">
      <div className="customer-footer__brand"><HeartHandshake size={22} /><strong>E-Life 智慧生活服務</strong></div>
      <p>資料只保存在此瀏覽器的這個網站，無資料庫、無跨裝置同步、無真實門市通知。</p>
      <div><Link to="/">回到首頁</Link><Link to="/advisor/dashboard">店員工作台</Link></div>
    </footer>
  </div>
}
