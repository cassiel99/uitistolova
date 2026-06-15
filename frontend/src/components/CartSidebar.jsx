import Icon from './Icon'
import { resolveImage } from '../api'
import { useCart } from '../context/CartContext'

export default function CartSidebar({ onClose, onCheckout }) {
  const { items, increment, decrement, removeItem, total } = useCart()

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="cart-sidebar">
        <div className="cart-sidebar__header">
          <h2 className="cart-sidebar__title">Корзина</h2>
          <button className="icon-btn icon-btn--ghost" onClick={onClose} aria-label="Закрыть корзину">
            <Icon name="close" />
          </button>
        </div>

        <div className="cart-sidebar__items">
          {items.length === 0 && <p className="empty-state">Корзина пока пуста</p>}
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item__image">
                {item.image ? (
                  <img src={resolveImage(item.image)} alt={item.name} />
                ) : (
                  <span className="image-placeholder">
                    <Icon name="image" size={20} />
                  </span>
                )}
              </div>
              <div className="cart-item__info">
                <p className="cart-item__name">{item.name}</p>
                <span className="cart-item__price">
                  {item.price} ₽ × {item.quantity}
                </span>
              </div>
              <div className="qty-control">
                <button className="qty-control__btn" onClick={() => decrement(item.id)} aria-label="Уменьшить количество">
                  <Icon name="minus" size={14} />
                </button>
                <span className="qty-control__value">{item.quantity}</span>
                <button className="qty-control__btn" onClick={() => increment(item.id)} aria-label="Увеличить количество">
                  <Icon name="plus" size={14} />
                </button>
              </div>
              <button className="cart-item__remove" onClick={() => removeItem(item.id)} aria-label="Удалить из корзины">
                <Icon name="trash" size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-sidebar__footer">
          <div className="cart-summary">
            <span>Итого</span>
            <span>{total} ₽</span>
          </div>
          <button className="btn btn--primary btn--block" disabled={items.length === 0} onClick={onCheckout}>
            Оформить заказ
          </button>
        </div>
      </aside>
    </>
  )
}
