import MenuItemCard from "./MenuItemCard.jsx";
import { useCart } from "../hooks/useCart.js";

// MenuList gets addToCart from context instead of an onAdd prop.
function MenuList({ items, onAdd, vendor }) {
  const { addToCart } = useCart();
  const handleAdd = onAdd || addToCart;

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>;
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          vendor={vendor}
          onAdd={handleAdd}
        />
      ))}
    </div>
  );
}

export default MenuList;