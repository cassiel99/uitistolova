import { useState } from 'react'
import Icon from './Icon'
import { useCart } from '../context/CartContext'
import { api } from '../api'

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export default function CheckoutModal({ onClose, onSuccess }) {
  const { items, total, clear } = useCart()
  const [form, setForm] = useState({ cardHolder: '', cardNumber: '', expiry: '', cvc: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const digits = form.cardNumber.replace(/\D/g, '')
    if (digits.length < 16) {
      setError('Введите номер карты полностью — 16 цифр')
      return
    }
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) {
      setError('Укажите срок действия карты в формате ММ/ГГ')
      return
    }
    if (!/^\d{3}$/.test(form.cvc)) {
      setError('CVC-код должен состоять из 3 цифр')
      return
    }
    if (!form.cardHolder.trim()) {
      setError('Укажите имя держателя карты')
      return
    }

    setLoading(true)
    try {
      const receipt = await api.createOrder({
        items: items.map((item) => ({ dish_id: item.id, quantity: item.quantity })),
        card_number: digits,
        card_holder: form.cardHolder.trim(),
        expiry: form.expiry,
      })
      clear()
      onSuccess(receipt)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">Оплата заказа</h2>
          <button className="icon-btn icon-btn--ghost" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal__body">
            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
              <label className="form-label">Имя держателя карты</label>
              <input
                className="form-input"
                value={form.cardHolder}
                onChange={(e) => setForm((f) => ({ ...f, cardHolder: e.target.value.toUpperCase() }))}
                placeholder="IVAN IVANOV"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Номер карты</label>
              <input
                className="form-input"
                value={form.cardNumber}
                onChange={(e) => setForm((f) => ({ ...f, cardNumber: formatCardNumber(e.target.value) }))}
                placeholder="0000 0000 0000 0000"
                inputMode="numeric"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Срок действия</label>
                <input
                  className="form-input"
                  value={form.expiry}
                  onChange={(e) => setForm((f) => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                  placeholder="ММ/ГГ"
                  inputMode="numeric"
                />
              </div>
              <div className="form-group">
                <label className="form-label">CVC</label>
                <input
                  className="form-input"
                  value={form.cvc}
                  onChange={(e) => setForm((f) => ({ ...f, cvc: e.target.value.replace(/\D/g, '').slice(0, 3) }))}
                  placeholder="000"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="cart-summary">
              <span>К оплате</span>
              <span>{total} ₽</span>
            </div>
          </div>
          <div className="modal__footer">
            <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
              <Icon name="card" size={16} />
              {loading ? 'Обработка…' : 'Оплатить'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
