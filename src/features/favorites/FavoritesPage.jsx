import { Link } from "react-router";
import { useState } from "react";
import { useCart } from "../../hooks/useCart.js";
import { useVendors } from "../../hooks/useVendors.js";
import { useFavorites } from "./useFavorites.js";
import { Loading } from "../../components/Status.jsx";

function FavoritesPage() {
  const {
    favorites,
    loading,
    error,
    fromCache,
    hasPendingWrites,
    removeFavorite,
  } = useFavorites();
  const { addToCart } = useCart();
  const { vendors } = useVendors();
  const [actionError, setActionError] = useState("");
  const [addedItemId, setAddedItemId] = useState("");

  async function handleRemove(itemId) {
    setActionError("");
    try {
      await removeFavorite(itemId);
    } catch (err) {
      setActionError(err.message || "Could not remove this favourite.");
    }
  }

  function handleAddToCart(item) {
    addToCart(item);
    setAddedItemId(item.id);
  }

  if (loading) return <Loading />;

  const displayFavorites = favorites.map((favorite) => {
    const vendor = vendors.find((entry) => entry.id === favorite.vendorId);
    const currentItem = vendor?.menu?.find(
      (entry) => entry.id === favorite.itemId,
    );
    const item = currentItem
      ? { ...currentItem, vendorId: vendor.id, vendorName: vendor.name }
      : {
          id: favorite.itemId || favorite.id,
          name: favorite.itemName,
          description: favorite.description || "",
          price: Number(favorite.price || 0),
          category: favorite.category || "Menu item",
          available: favorite.available !== false,
          vendorId: favorite.vendorId,
          vendorName: favorite.vendorName || "CampusEats vendor",
        };

    return { favorite, item, vendor };
  });

  return (
    <section>
      <div className="favorites-heading">
        <div>
          <h2 className="section-title">My Favourites</h2>
          <p className="muted">Your saved food, ready to add to your cart.</p>
        </div>
        <span className="favorites-count">{favorites.length} saved</span>
      </div>

      {(fromCache || hasPendingWrites) && (
        <p className="offline-notice" role="status">
          {hasPendingWrites
            ? "Your changes are saved on this device and will sync when you are online."
            : "Showing your locally saved favourites. They will refresh when you are online."}
        </p>
      )}

      {error && (
        <p className="field-error" role="alert">
          Could not sync favourites: {error}
        </p>
      )}
      {actionError && (
        <p className="field-error" role="alert">
          {actionError}
        </p>
      )}

      {displayFavorites.length === 0 ? (
        <div className="card favorites-empty">
          <div className="empty-heart" aria-hidden="true">
            ♡
          </div>
          <h3>No favourites yet</h3>
          <p className="muted">
            Browse a vendor and tap the heart on any food item to save it here.
          </p>
          <Link className="btn favorites-browse" to="/">
            Browse vendors
          </Link>
        </div>
      ) : (
        <div className="grid favorites-grid">
          {displayFavorites.map(({ favorite, item, vendor }) => (
            <article className="card favorite-card" key={favorite.id}>
              <div className="favorite-card-top">
                <div className="thumb" aria-hidden="true">
                  {item.name?.charAt(0) || "F"}
                </div>
                <button
                  type="button"
                  className="favorite-remove"
                  onClick={() => handleRemove(favorite.id)}
                  aria-label={`Remove ${item.name} from favourites`}
                  title="Remove from favourites"
                >
                  ♥
                </button>
              </div>
              <p className="tag">{item.category}</p>
              <h3>{item.name}</h3>
              <p className="muted">{item.vendorName}</p>
              <p className="muted">{item.description}</p>
              <p className="price">RM {Number(item.price).toFixed(2)}</p>
              <div className="favorite-card-actions">
                <button
                  type="button"
                  className="btn"
                  disabled={item.available === false}
                  onClick={() => handleAddToCart(item)}
                >
                  {item.available === false
                    ? "Sold out"
                    : addedItemId === item.id
                      ? "Added to cart ✓"
                      : "Add to cart"}
                </button>
                {vendor && (
                  <Link
                    className="favorite-vendor-link"
                    to={`/vendor/${vendor.id}`}
                  >
                    View shop
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default FavoritesPage;
