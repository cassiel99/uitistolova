import Icon from './Icon'

export default function Receipt({ order, onClose }) {
  const date = new Date(order.created_at.replace(' ', 'T'))

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">Чек заказа</h2>
          <button className="icon-btn icon-btn--ghost" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>
        <div className="modal__body receipt">
          <div className="receipt__icon">
            <Icon name="check" size={28} />
          </div>
          <p className="receipt__status">Оплачено</p>
          <p className="receipt__number">{order.order_number}</p>
          <p className="receipt__date">
            {date.toLocaleDateString('ru-RU')} в{' '}
            {date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
          </p>

          <div className="receipt__list">
            {order.items.map((item, index) => (
              <div className="receipt__row" key={index}>
                <span className="receipt__row-name">{item.name}</span>
                <span className="receipt__row-qty">× {item.quantity}</span>
                <span>{(item.price * item.quantity).toFixed(0)} ₽</span>
              </div>
            ))}
          </div>

          <div className="receipt__total">
            <span>Итого</span>
            <span>{order.total.toFixed(0)} ₽</span>
          </div>

          <p className="receipt__card">Оплачено картой •••• {order.card_last4}</p>

          <button className="btn btn--primary btn--block" onClick={onClose}>
            Вернуться в меню
          </button>
        </div>
      </div>
    </>
  )
}
