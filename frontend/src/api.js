const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const ASSET_BASE_URL = API_URL.replace(/\/api\/?$/, '')

export function resolveImage(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${ASSET_BASE_URL}${path}`
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'Ошибка запроса к серверу')
  }

  if (res.status === 204) {
    return null
  }

  return res.json()
}

export const api = {
  getCategories: () => request('/categories'),
  getTags: () => request('/tags'),
  getDishes: (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== '')),
    ).toString()
    return request(`/dishes${query ? `?${query}` : ''}`)
  },

  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (orderNumber) => request(`/orders/${encodeURIComponent(orderNumber)}`),

  adminLogin: (username, password) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  adminLogout: () => request('/admin/logout', { method: 'POST' }),
  adminMe: () => request('/admin/me'),

  createDish: (payload) => request('/admin/dishes', { method: 'POST', body: JSON.stringify(payload) }),
  updateDish: (id, payload) => request(`/admin/dishes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDish: (id) => request(`/admin/dishes/${id}`, { method: 'DELETE' }),
  setDishStock: (id, inStock) =>
    request(`/admin/dishes/${id}/stock`, { method: 'PUT', body: JSON.stringify({ in_stock: inStock }) }),
  setDishTags: (id, tagIds) =>
    request(`/admin/dishes/${id}/tags`, { method: 'PUT', body: JSON.stringify({ tags: tagIds }) }),

  createTag: (payload) => request('/admin/tags', { method: 'POST', body: JSON.stringify(payload) }),

  uploadImage: async (file) => {
    const formData = new FormData()
    formData.append('image', file)

    const res = await fetch(`${API_URL}/admin/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Не удалось загрузить изображение')
    }

    return res.json()
  },
}
