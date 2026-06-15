import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Hero from '../components/Hero'
import CategoryTabs from '../components/CategoryTabs'
import DishCard from '../components/DishCard'
import CartSidebar from '../components/CartSidebar'
import CheckoutModal from '../components/CheckoutModal'
import Receipt from '../components/Receipt'
import { api } from '../api'

export default function MenuPage() {
  const [categories, setCategories] = useState([])
  const [dishes, setDishes] = useState([])
  const [activeCategory, setActiveCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    Promise.all([api.getCategories(), api.getDishes()])
      .then(([categoryList, dishList]) => {
        setCategories(categoryList)
        setDishes(dishList)
      })
      .finally(() => setLoading(false))
  }, [])

  const newDishes = dishes.filter((dish) => dish.tags.some((tag) => tag.slug === 'new'))
  const popularDishes = dishes.filter((dish) => dish.tags.some((tag) => tag.slug === 'popular'))
  const visibleDishes = activeCategory ? dishes.filter((dish) => dish.category.slug === activeCategory) : dishes

  return (
    <>
      <Header onCartClick={() => setCartOpen(true)} />
      <Hero />

      <main className="container">
        {loading ? (
          <div className="page-state">Загрузка меню…</div>
        ) : (
          <>
            {newDishes.length > 0 && (
              <section className="section" id="new">
                <div className="section__header">
                  <h2 className="section__title">Новинки</h2>
                </div>
                <div className="dish-grid">
                  {newDishes.map((dish) => (
                    <DishCard key={dish.id} dish={dish} />
                  ))}
                </div>
              </section>
            )}

            {popularDishes.length > 0 && (
              <section className="section" id="popular">
                <div className="section__header">
                  <h2 className="section__title">Популярное</h2>
                  <span className="section__hint">Блюда-лидеры по числу заказов</span>
                </div>
                <div className="dish-grid">
                  {popularDishes.map((dish) => (
                    <DishCard key={dish.id} dish={dish} />
                  ))}
                </div>
              </section>
            )}

            <section className="section" id="menu">
              <div className="section__header">
                <h2 className="section__title">Меню</h2>
              </div>
              <CategoryTabs categories={categories} active={activeCategory} onChange={setActiveCategory} />
              {visibleDishes.length === 0 ? (
                <p className="empty-state">В этой категории пока нет блюд</p>
              ) : (
                <div className="dish-grid">
                  {visibleDishes.map((dish) => (
                    <DishCard key={dish.id} dish={dish} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>
            Столовая ЮУТУ — учебный проект · <Link to="/admin/login">Вход для сотрудников</Link>
          </p>
        </div>
      </footer>

      {cartOpen && (
        <CartSidebar
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false)
            setCheckoutOpen(true)
          }}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          onClose={() => setCheckoutOpen(false)}
          onSuccess={(order) => {
            setCheckoutOpen(false)
            setReceipt(order)
            api.getDishes().then(setDishes)
          }}
        />
      )}

      {receipt && <Receipt order={receipt} onClose={() => setReceipt(null)} />}
    </>
  )
}
