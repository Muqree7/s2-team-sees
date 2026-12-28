import { useState } from 'react'
import { useCart } from '../hooks/useCart'
import FavouriteButton from '../features/favourites/components/FavouriteButton'
import DietaryInfoDisplay from '../features/allergens-and-halal/DietaryInfoDisplay.jsx'

export default function MenuList({ items = [], open = true }) {
  const { addToCart } = useCart()
  const [showPopularOnly, setShowPopularOnly] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = ['All', ...new Set(items.map((item) => item.category).filter(Boolean))]

  const displayedItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
    const matchesPopular = showPopularOnly ? item.popular : true
    return matchesCategory && matchesPopular
  })

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
        <button
          type="button"
          className="btn"
          style={{ background: showPopularOnly ? '#1b4332' : '#e4e7eb', color: showPopularOnly ? '#fff' : '#000', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', width: 'auto' }}
          onClick={() => setShowPopularOnly((prev) => !prev)}
        >
          {showPopularOnly ? 'Show All Items' : '🔥 Show Popular Only'}
        </button>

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
              }}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          )
        })}
      </div>

      <div className="grid">
        {displayedItems.map((item) => (
          <div key={item.id} id={`item-${item.id}`} className="card"> {/* 👈 ADD THE ID HERE */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h3>{item.name}</h3>
                {item.popular && (
                  <span style={{ 
                      background: '#fef3c2', 
                      color: '#b45309', 
                      fontSize: '0.75rem', 
                      fontWeight: 'bold', 
                      padding: '0.2rem 0.5rem', 
                      borderRadius: '12px', 
                      border: '1px solid #f59e0b',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}>
                    Popular ⭐
                  </span>
              )}
            </div>
            <p>{item.description}</p>
            <p><strong>RM {item.price.toFixed(2)}</strong></p>
            <p>{item.description}</p>
            <DietaryInfoDisplay item={item} />
            <p><strong>RM {item.price.toFixed(2)}</strong></p>
            <FavouriteButton item={item} />
            <button className="btn" disabled={!open || item.available === false} onClick={() => addToCart(item)}>
              {item.available === false ? 'Sold out' : open ? 'Add to cart' : 'Shop closed'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}