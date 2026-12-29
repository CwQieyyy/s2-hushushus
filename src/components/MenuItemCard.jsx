import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useFavorites } from "../features/favorites/useFavorites.js";

// MenuItemCard shows the menu item, lets students save it, and reports cart clicks.
function MenuItemCard({ item, vendor, onAdd }) {
  const { user, loading: authLoading } = useAuth();
  const {
    isFavorite,
    loading: favoritesLoading,
    toggleFavorite,
  } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [favoriteError, setFavoriteError] = useState("");
  const saved = isFavorite(item.id);

  async function handleFavoriteClick() {
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    setFavoriteError("");
    try {
      await toggleFavorite(item, vendor);
    } catch (error) {
      setFavoriteError(error.message || "Could not update your favourites.");
    }
  }

  return (
    <article className="card menu-card">
      <div className="menu-card-top">
        <div className="thumb" aria-hidden="true">
          {item.name.charAt(0)}
        </div>
        <button
          type="button"
          className={`favorite-toggle${saved ? " is-favorite" : ""}`}
          onClick={handleFavoriteClick}
          disabled={favoritesLoading || authLoading}
          aria-label={
            saved
              ? `Remove ${item.name} from favourites`
              : `Add ${item.name} to favourites`
          }
          aria-pressed={saved}
          title={saved ? "Remove from favourites" : "Add to favourites"}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      {favoriteError && (
        <p className="field-error" role="alert">
          {favoriteError}
        </p>
      )}
      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? "Add to cart" : "Sold out"}
      </button>
    </article>
  );
}

export default MenuItemCard;
