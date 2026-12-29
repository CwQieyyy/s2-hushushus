import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, placeOrder } = useCart()
  const navigate = useNavigate()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderError, setOrderError] = useState('')

  const vendorIds = [...new Set(cart.map((line) => line.item.vendorId).filter(Boolean))]
  const hasMultipleVendors = vendorIds.length > 1
  const hasMissingVendor = cart.some((line) => !line.item.vendorId)

  async function handlePlaceOrder(details) {
    if (hasMultipleVendors || hasMissingVendor || isSubmitting) return

    setIsSubmitting(true)
    setOrderError('')

    try {
      const vendorId = vendorIds[0]
      const vendorName = cart[0].item.vendorName

      await placeOrder({ ...details, vendorId, vendorName })
      navigate('/orders')
    } catch (error) {
      console.error('Failed to place order:', error)
      setOrderError('Unable to place your order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        <p className="muted">Your cart is empty. Pick something from a menu first.</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>

      {hasMultipleVendors && (
        <p className="field-error" role="alert">
          Your cart contains items from different restaurants. Please order from one restaurant at a time.
        </p>
      )}

      {hasMissingVendor && (
        <p className="field-error" role="alert">
          Some cart items are missing restaurant information. Please remove them and add them again from a restaurant menu.
        </p>
      )}

      {orderError && (
        <p className="field-error" role="alert">
          {orderError}
        </p>
      )}

      <div className="cart-layout">
        <div className="card">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={`${line.item.vendorId}-${line.item.id}`}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
              />
            ))}
          </ul>
          <p className="cart-total">Total: RM {total.toFixed(2)}</p>
        </div>

        <div>
          <CheckoutForm
            onPlaceOrder={handlePlaceOrder}
            disabled={isSubmitting || hasMultipleVendors || hasMissingVendor}
          />
          {isSubmitting && (
            <p className="muted">Submitting your order...</p>
          )}
        </div>
      </div>
    </section>
  )
}

export default CartPage