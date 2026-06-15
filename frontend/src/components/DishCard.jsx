import Icon from './Icon'
import { resolveImage } from '../api'
import { useCart } from '../context/CartContext'

export default function DishCard({ dish }) {
  const { addItem, increment, decrement, getQuantity } = useCart()
  const quantity = getQuantity(dish.id)

  return (
    <article className="dish-card">
      <div className="dish-card__image">
        {dish.image ? (
          <img src={resolveImage(dish.image)} alt={dish.name} loading="lazy" />
        ) : (
          <span className="image-placeholder">
            <Icon name="image" size={28} />
          </span>
        )}
        {dish.tags.length > 0 && (
          <div className="dish-card__tags">
            {dish.tags.map((tag) => (
              <span key={tag.id} className="tag-badge" style={{ background: tag.color }}>
                {tag.name}
              </span>
            ))}
          </div>
        )}
        {!dish.in_stock && <div className="dish-card__out">Нет в наличии</div>}
      </div>
      <div className="dish-card__body">
        <h3 className="dish-card__name">{dish.name}</h3>
        <p className="dish-card__desc">{dish.description}</p>
        <div className="dish-card__footer">
          <span className="dish-card__price">{dish.price} ₽</span>
          {!dish.in_stock ? (
            <button className="add-btn" disabled>
              Недоступно
            </button>
          ) : quantity > 0 ? (
            <div className="qty-control">
              <button className="qty-control__btn" onClick={() => decrement(dish.id)} aria-label="Убрать одну порцию">
                <Icon name="minus" size={16} />
              </button>
              <span className="qty-control__value">{quantity}</span>
              <button className="qty-control__btn" onClick={() => increment(dish.id)} aria-label="Добавить ещё одну">
                <Icon name="plus" size={16} />
              </button>
            </div>
          ) : (
            <button className="add-btn" onClick={() => addItem(dish)}>
              <Icon name="plus" size={16} />
              Добавить
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
