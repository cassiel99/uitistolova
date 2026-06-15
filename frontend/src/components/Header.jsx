import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useCart } from '../context/CartContext'

function LogoIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" className="logo__icon">
      <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8v9a3 3 0 0 0 3 3v8M12 8v8M15 8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M24 8c-2.2 0-3.4 2-3.4 5.5S21.8 19 24 19v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export default function Header({ onCartClick }) {
  const { count } = useCart()

  return (
    <header className="app-header">
      <div className="container app-header__inner">
        <Link to="/" className="logo">
          <LogoIcon />
          <span>
            Столовая ЮУТУ
            <span className="logo__sub">Южно-Уральский технологический университет</span>
          </span>
        </Link>

        <nav className="app-nav">
          <a href="#new">Новинки</a>
          <a href="#popular">Популярное</a>
          <a href="#menu">Меню</a>
        </nav>

        <div className="header-actions">
          <button className="icon-btn" onClick={onCartClick} aria-label="Корзина">
            <Icon name="cart" />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}
