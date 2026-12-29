// Feature: Rating & Reviews
// Owner: 2419572

import { useEffect, useState } from "react";
import { subscribeToReviews } from "./reviewService.js";

export function useReviews(shopId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setReviews([]);
    setLoading(true);
    setError(null);

    if (!shopId) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToReviews(
      shopId,
      (data) => {
        setReviews(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [shopId]);

  const reviewCount = reviews.length;

  const averageRating =
    reviewCount > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
      : 0;

  return {
    reviews,
    loading,
    error,
    reviewCount,
    averageRating,
  };
}
