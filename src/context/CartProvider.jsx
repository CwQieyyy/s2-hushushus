import { CartContext } from "./cart-context.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase.js";

// CartProvider owns the cart and the orders, and shares them with every component below it.
// No more passing cart props through Header, pages and lists (prop drilling).
export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("campuseats-cart", []);
  const [orders, setOrders] = useLocalStorage("campuseats-orders", []);

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find(
        (line) =>
          line.item.id === item.id &&
          line.item.vendorId === item.vendorId,
      );

      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id &&
          line.item.vendorId === item.vendorId
            ? { ...line, qty: line.qty + 1 }
            : line,
        );
      }

      return [...prev, { item, qty: 1 }];
    });
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    );
  }

  function removeFromCart(itemId) {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId));
  }

  async function placeOrder(details) {
    if (!details.vendorId) {
      throw new Error("Restaurant information is missing.");
    }

    // Add the order to the restaurant's public queue in Firestore.
    const queueOrder = await addDoc(
      collection(db, "shopQueues", details.vendorId, "orders"),
      {
        status: "pending",
        createdAt: serverTimestamp(),
      },
    );

    const order = {
      id: `ord-${Date.now()}`,
      queueOrderId: queueOrder.id,
      createdAt: new Date().toISOString(),
      ...details,
      lines: cart,
      total: cart.reduce(
        (sum, line) => sum + line.item.price * line.qty,
        0,
      ),
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);

    return order;
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  const value = {
    cart,
    orders,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    placeOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}