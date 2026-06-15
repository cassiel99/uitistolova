import Icon from '../Icon'
import { resolveImage } from '../../api'

export default function DishTable({ dishes, onEdit, onDelete, onToggleStock }) {
  if (dishes.length === 0) {
    return <p className="empty-state">Пока нет ни одного блюда</p>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>Название</th>
            <th>Категория</th>
            <th>Цена</th>
            <th>Теги</th>
            <th>В наличии</th>
            <th>Продано</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {dishes.map((dish) => (
            <tr key={dish.id}>
              <td>
                <div className="admin-dish-thumb">
                  {dish.image ? (
                    <img src={resolveImage(dish.image)} alt={dish.name} />
                  ) : (
                    <span className="image-placeholder">
                      <Icon name="image" size={18} />
                    </span>
                  )}
                </div>
              </td>
              <td>{dish.name}</td>
              <td>{dish.category.name}</td>
              <td>{dish.price} ₽</td>
              <td>
                <div className="admin-tags">
                  {dish.tags.length === 0 && '—'}
                  {dish.tags.map((tag) => (
                    <span key={tag.id} className="tag-badge" style={{ background: tag.color }}>
                      {tag.name}
                      {tag.is_auto ? ' · авто' : ''}
                    </span>
                  ))}
                </div>
              </td>
              <td>
                <button
                  type="button"
                  className={`toggle-switch ${dish.in_stock ? 'on' : ''}`}
                  onClick={() => onToggleStock(dish)}
                  aria-label="Переключить наличие"
                >
                  <span className="toggle-switch__dot" />
                </button>
              </td>
              <td>{dish.sales_count}</td>
              <td>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn--ghost icon-btn--sm"
                    onClick={() => onEdit(dish)}
                    aria-label="Редактировать"
                  >
                    <Icon name="edit" size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--ghost icon-btn--sm"
                    onClick={() => onDelete(dish)}
                    aria-label="Удалить"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
