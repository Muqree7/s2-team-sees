// src/components/MenuList.jsx
import { useState } from 'react'

function MenuList({ items = [], onAdd }) {
  const [showPopularOnly, setShowPopularOnly] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Extract unique categories dynamically based on the current items
  const categories = ['All', ...new Set(items.map((item) => item.category).filter(Boolean))]

  // Filter items by both selected category and popular status
  const displayedItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory
    const matchesPopular = showPopularOnly ? item.popular : true
    return matchesCategory && matchesPopular
  })

  return (
    <div>
      {/* Popular Toggle & Category Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          alignItems: 'center',
          marginBottom: '1rem'
        }}
      >
        {/* Popular Toggle Button */}
        <button
          type="button"
          className="btn"
          style={{
            background: showPopularOnly ? '#1b4332' : '#e4e7eb',
            color: showPopularOnly ? '#fff' : '#000',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
          onClick={() => setShowPopularOnly((prev) => !prev)}
        >
          {showPopularOnly ? 'Show All Items' : '🔥 Show Popular Only'}
        </button>

        {/* Category Pill Buttons */}
        {categories.map((cat) => {
          const isActive = selectedCategory === cat
          return (
            <button
              key={cat}
              type="button"
              style={{
                background: isActive ? '#005f4b' : '#fff',
                color: isActive ? '#fff' : '#333',
                border: '1px solid #ccc',
                padding: '0.4rem 0.9rem',
                borderRadius: '20px',
                cursor: 'pointer',
                fontWeight: isActive ? 'bold' : 'normal',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          )
        })}
      </div>

      {/* Item Grid */}
      <div className="grid">
        {displayedItems.map((item) => (
          <div key={item.id} className="card">
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <h3>{item.name}</h3>
              {item.popular && (
                <span
                  style={{
                    background: '#fef3c2',
                    color: '#b45309',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '12px',
                    border: '1px solid #f59e0b'
                  }}
                >
                  Popular ⭐
                </span>
              )}
            </div>
            <p>{item.description}</p>
            <p>
              <strong>RM {item.price.toFixed(2)}</strong>
            </p>
            <button className="btn" onClick={() => onAdd(item)}>
              Add to cart
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MenuList