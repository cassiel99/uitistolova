import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import DishTable from '../components/admin/DishTable'
import DishForm from '../components/admin/DishForm'
import { api } from '../api'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [authChecked, setAuthChecked] = useState(false)
  const [user, setUser] = useState(null)
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingDish, setEditingDish] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .adminMe()
      .then(setUser)
      .catch(() => navigate('/admin/login'))
      .finally(() => setAuthChecked(true))
  }, [navigate])

  const loadData = () => {
    setLoading(true)
    return Promise.all([api.getCategories(), api.getTags(), api.getDishes()])
      .then(([categoryList, tagList, dishList]) => {
        setCategories(categoryList)
        setTags(tagList)
        setDishes(dishList)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (authChecked && user) {
      loadData()
    }
  }, [authChecked, user])

  const handleLogout = async () => {
    await api.adminLogout()
    navigate('/admin/login')
  }

  const handleToggleStock = async (dish) => {
    try {
      await api.setDishStock(dish.id, !dish.in_stock)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (dish) => {
    if (!window.confirm(`Удалить блюдо «${dish.name}»?`)) return
    try {
      await api.deleteDish(dish.id)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleTagCreated = (tag) => {
    setTags((prev) => [...prev, tag])
  }

  const handleSave = async (payload) => {
    if (editingDish && editingDish !== 'new') {
      await api.updateDish(editingDish.id, payload)
    } else {
      await api.createDish(payload)
    }
    setEditingDish(null)
    loadData()
  }

  if (!authChecked) {
    return <div className="page-state">Проверка доступа…</div>
  }

  return (
    <>
      <header className="admin-header">
        <div className="container admin-header__inner">
          <h1 className="admin-header__title">Админ-панель · Столовая ЮУТУ</h1>
          <div className="admin-header__user">
            <span>
              <Icon name="user" size={16} /> {user?.username}
            </span>
            <button className="btn btn--ghost btn--sm" onClick={handleLogout}>
              <Icon name="logout" size={16} />
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="admin-toolbar">
          <h2 className="section__title">Блюда</h2>
          <button className="btn btn--primary" onClick={() => setEditingDish('new')}>
            <Icon name="plus" size={16} />
            Добавить блюдо
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        {loading ? (
          <div className="page-state">Загрузка…</div>
        ) : (
          <DishTable dishes={dishes} onEdit={setEditingDish} onDelete={handleDelete} onToggleStock={handleToggleStock} />
        )}
      </main>

      {editingDish && (
        <DishForm
          dish={editingDish === 'new' ? null : editingDish}
          categories={categories}
          tags={tags}
          onClose={() => setEditingDish(null)}
          onSave={handleSave}
          onTagCreated={handleTagCreated}
        />
      )}
    </>
  )
}
