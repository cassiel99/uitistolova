import { useState } from 'react'
import Icon from '../Icon'
import ImagePicker from './ImagePicker'
import TagPicker from './TagPicker'

export default function DishForm({ dish, categories, tags, onClose, onSave, onTagCreated }) {
  const isEdit = Boolean(dish)
  const [form, setForm] = useState({
    name: dish?.name || '',
    description: dish?.description || '',
    price: dish?.price ?? '',
    category_id: dish?.category.id || categories[0]?.id || '',
    image: dish?.image || '',
    in_stock: dish ? dish.in_stock : true,
    tags: dish ? dish.tags.filter((tag) => tag.slug !== 'popular').map((tag) => tag.id) : [],
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const popularTag = dish?.tags.find((tag) => tag.slug === 'popular' && tag.is_auto)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Укажите название блюда')
      return
    }
    if (!form.price || Number(form.price) <= 0) {
      setError('Укажите цену блюда')
      return
    }
    if (!form.image.trim()) {
      setError('Добавьте изображение блюда')
      return
    }

    setSaving(true)
    try {
      await onSave({
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category_id: Number(form.category_id),
        image: form.image,
        in_stock: form.in_stock,
        tags: form.tags,
      })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">{isEdit ? 'Редактирование блюда' : 'Новое блюдо'}</h2>
          <button className="icon-btn icon-btn--ghost" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal__body">
            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
              <label className="form-label">Название</label>
              <input
                className="form-input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Состав</label>
              <textarea
                className="form-textarea"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Цена, ₽</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Категория</label>
                <select
                  className="form-select"
                  value={form.category_id}
                  onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Изображение</label>
              <ImagePicker value={form.image} onChange={(image) => setForm((f) => ({ ...f, image }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Теги</label>
              <TagPicker
                tags={tags}
                selected={form.tags}
                onChange={(tagIds) => setForm((f) => ({ ...f, tags: tagIds }))}
                onTagCreated={onTagCreated}
              />
              {popularTag && (
                <div className="badge-auto" style={{ marginTop: 10 }}>
                  <Icon name="tag" size={14} />
                  Популярное — присвоено автоматически по числу продаж
                </div>
              )}
            </div>

            <label className="form-checkbox">
              <input
                type="checkbox"
                checked={form.in_stock}
                onChange={(e) => setForm((f) => ({ ...f, in_stock: e.target.checked }))}
              />
              Блюдо в наличии
            </label>
          </div>
          <div className="modal__footer">
            <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary btn--block" disabled={saving}>
              {saving ? 'Сохранение…' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
