export default function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="category-tabs">
      <button className={`category-tab ${active === '' ? 'active' : ''}`} onClick={() => onChange('')}>
        Все блюда
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          className={`category-tab ${active === category.slug ? 'active' : ''}`}
          onClick={() => onChange(category.slug)}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
