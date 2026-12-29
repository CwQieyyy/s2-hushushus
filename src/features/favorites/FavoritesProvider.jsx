import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { FavoritesContext } from "./favorites-context.js";
import {
  deleteFavorite,
  saveFavorite,
  subscribeToFavorites,
} from "./favorites-service.js";

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [favoritesUid, setFavoritesUid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromCache, setFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      setFavoritesUid(null);
      setLoading(false);
      setError("");
      setFromCache(false);
      setHasPendingWrites(false);
      return undefined;
    }

    // Never show the previous account's favourites while a new account loads.
    setFavorites([]);
    setFavoritesUid(user.uid);
    setFromCache(false);
    setHasPendingWrites(false);
    setLoading(true);
    setError("");

    const unsubscribe = subscribeToFavorites(
      user.uid,
      ({
        favorites: nextFavorites,
        fromCache: cached,
        hasPendingWrites: pending,
      }) => {
        setFavorites(nextFavorites);
        setFromCache(cached);
        setHasPendingWrites(pending);
        setLoading(false);
        setError("");
      },
      (err) => {
        setError(err.message || "Unable to load your favourites.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  const visibleFavorites = user && favoritesUid === user.uid ? favorites : [];

  async function toggleFavorite(item, vendor) {
    if (!user) throw new Error("Please log in to save favourites.");

    const alreadySaved = visibleFavorites.some(
      (favorite) => favorite.id === item.id,
    );
    if (alreadySaved) {
      await deleteFavorite(user.uid, item.id);
    } else {
      await saveFavorite(user.uid, item, vendor);
    }
  }

  async function removeFavorite(itemId) {
    if (!user) throw new Error("Please log in to manage favourites.");
    await deleteFavorite(user.uid, itemId);
  }

  const favoriteIds = useMemo(
    () => new Set(visibleFavorites.map((favorite) => favorite.id)),
    [visibleFavorites],
  );

  const value = {
    favorites: visibleFavorites,
    loading,
    error,
    fromCache,
    hasPendingWrites,
    isFavorite: (itemId) => favoriteIds.has(itemId),
    toggleFavorite,
    removeFavorite,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}
