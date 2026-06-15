import { useState } from 'react'
import Icon from '../Icon'
import { api, resolveImage } from '../../api'

export default function ImagePicker({ value, onChange }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError('')
    setUploading(true)
    try {
      const { url } = await api.uploadImage(file)
      onChange(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="image-picker">
      <div className="image-picker__preview">
        {value ? (
          <img src={resolveImage(value)} alt="Фото блюда" />
        ) : (
          <span className="image-picker__placeholder">
            <Icon name="image" size={28} />
          </span>
        )}
      </div>
      <div className="image-picker__controls">
        <label className="btn btn--ghost btn--sm image-picker__upload">
          <Icon name="upload" size={16} />
          {uploading ? 'Загрузка…' : 'Загрузить фото'}
          <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} hidden />
        </label>
        <input
          className="form-input"
          type="text"
          placeholder="Или вставьте ссылку на изображение"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}
