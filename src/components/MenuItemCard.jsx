// MenuItemCard gets one item through props and reports clicks upward through onAdd.
import { useMenuInformation } from '../features/AllergensHalal/hooks/useMenuInformation.js'
import AllergenInfo from '../features/AllergensHalal/components/AllergenInfo.jsx'
import HalalInfo from '../features/AllergensHalal/components/HalalInfo.jsx'

function MenuItemCard({ item, onAdd }) {
    const { information, loading, error } = useMenuInformation(item.id)
  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
            {loading ? (
        <p className="muted">Loading food information...</p>
      ) : error ? (
        <p className="muted">Food information currently unavailable.</p>
      ) : (
        <>
          <HalalInfo status={information?.halalStatus} />
          <AllergenInfo information={information} />
        </>
      )}
      <button className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard
