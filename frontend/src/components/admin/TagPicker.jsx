import { useState } from 'react'
import Icon from '../Icon'
import { api } from '../../api'

export default function TagPicker({ tags, selected, onChange, onTagCreated }) {
  const manageable = tags.filter((tag) => tag.slug !== 'popular')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState('#2bbf9e')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((tagId) => tagId !== id))
    } else {
      onChange([...selected, id])
    }
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    if (!name.trim()) return

    setError('')
    setSaving(true)
    try {
      const tag = await api.createTag({ name: name.trim(), color })
      onTagCreated(tag)
      onChange([...selected, tag.id])
      setName('')
      setColor('#2bbf9e')
      setAdding(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="tag-picker-wrap">
      <div className="tag-picker">
        {manageable.map((tag) => (
          <button
            type="button"
            key={tag.id}
            className={`tag-picker__option ${selected.includes(tag.id) ? 'active' : ''}`}
            onClick={() => toggle(tag.id)}
          >
            {tag.name}
          </button>
        ))}
        <button type="button" className="tag-picker__option tag-picker__add" onClick={() => setAdding((v) => !v)}>
          <Icon name="plus" size={14} />
          Новый тег
        </button>
      </div>

      {adding && (
        <form className="tag-picker__form" onSubmit={handleCreate}>
          <input
            className="form-input"
            type="text"
            placeholder="Название тега"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <input
            className="tag-picker__color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Цвет тега"
          />
          <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
            {saving ? 'Сохранение…' : 'Добавить'}
          </button>
        </form>
      )}

      {error && <div className="form-error">{error}</div>}
    </div>
  )
}
