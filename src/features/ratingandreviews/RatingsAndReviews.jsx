// Feature: Rating & Reviews
// Owner: 2419572

import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useReviews } from "./useReviews.js";
import { createReview, updateReview, deleteReview } from "./reviewService.js";
import "./ratingsandreviews.css";

function RatingsAndReviews({ shopId }) {
  const { user, loading: authLoading } = useAuth();

  const { reviews, loading, error, reviewCount, averageRating } =
    useReviews(shopId);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  const ownReview = reviews.find((review) => review.userId === user?.uid);

  function resetForm() {
    setRating(0);
    setComment("");
    setEditing(false);
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setMessage("");

    if (!user || submitting) return;

    if (rating < 1 || rating > 5) {
      setFormError("Please select a rating from 1 to 5 stars.");
      return;
    }

    if (!comment.trim()) {
      setFormError("Please write a review.");
      return;
    }

    if (comment.trim().length > 500) {
      setFormError("Your review must not exceed 500 characters.");
      return;
    }

    setSubmitting(true);

    try {
      if (editing && ownReview) {
        await updateReview(shopId, user.uid, rating, comment);
        setMessage("Your review has been updated.");
      } else if (!ownReview) {
        await createReview(shopId, user, rating, comment);
        setMessage("Thank you for your review!");
      } else {
        setFormError("You have already reviewed this shop.");
        return;
      }

      resetForm();
    } catch (err) {
      setFormError("Unable to save your review. Please try again.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(review) {
    setRating(review.rating);
    setComment(review.comment);
    setEditing(true);
    setFormError("");
    setMessage("");
  }

  async function handleDelete() {
    if (!user || !ownReview || submitting) return;

    if (!window.confirm("Are you sure you want to delete your review?")) {
      return;
    }

    setSubmitting(true);
    setFormError("");
    setMessage("");

    try {
      await deleteReview(shopId, user.uid);
      resetForm();
      setMessage("Your review has been deleted.");
    } catch (err) {
      setFormError("Unable to delete your review. Please try again.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  function renderStars(value) {
    return "★".repeat(value) + "☆".repeat(5 - value);
  }

  function formatDate(timestamp) {
    if (!timestamp?.toDate) return "Just now";

    return timestamp.toDate().toLocaleDateString("en-MY", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <section className="rr-section">
      <h2 className="rr-title">Ratings & Reviews</h2>

      {loading ? (
        <p>Loading reviews...</p>
      ) : error ? (
        <p className="rr-error" role="alert">
          Unable to load reviews. Please try again later.
        </p>
      ) : (
        <>
          <div className="rr-summary">
            <span className="rr-average">{averageRating.toFixed(1)}</span>

            <div>
              <div className="rr-stars">
                {renderStars(Math.round(averageRating))}
              </div>

              <p className="rr-muted">
                {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          {authLoading ? (
            <p>Checking sign-in status...</p>
          ) : !user ? (
            <p className="rr-muted">
              <Link to="/login">Sign in</Link> to write a review.
            </p>
          ) : !ownReview || editing ? (
            <form className="rr-form" onSubmit={handleSubmit}>
              <h3>{editing ? "Edit your review" : "Write a review"}</h3>

              <div
                className="rr-star-picker"
                role="group"
                aria-label="Select star rating"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={
                      star <= rating
                        ? "rr-star-button rr-selected"
                        : "rr-star-button"
                    }
                    onClick={() => setRating(star)}
                    aria-label={`${star} out of 5 stars`}
                    aria-pressed={star === rating}
                    disabled={submitting}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label htmlFor="rr-comment">Your review</label>

              <textarea
                id="rr-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Share your experience with this shop..."
                maxLength={500}
                rows={4}
                disabled={submitting}
              />

              <p className="rr-character-count">
                {comment.length}/500 characters
              </p>

              <div className="rr-actions">
                <button
                  type="submit"
                  className="rr-primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editing
                      ? "Update Review"
                      : "Submit Review"}
                </button>

                {editing && (
                  <button
                    type="button"
                    className="rr-secondary-button"
                    onClick={resetForm}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p className="rr-muted">
              You have already reviewed this shop. You can edit or delete your
              review below.
            </p>
          )}

          {formError && (
            <p className="rr-error" role="alert">
              {formError}
            </p>
          )}

          {message && (
            <p className="rr-success" role="status">
              {message}
            </p>
          )}

          <div className="rr-review-list">
            <h3>Customer Reviews</h3>

            {reviews.length === 0 ? (
              <p className="rr-muted">
                No reviews yet. Be the first to leave one!
              </p>
            ) : (
              reviews.map((review) => (
                <article key={review.id} className="rr-review-card">
                  <div className="rr-review-header">
                    <strong>
                      {review.userName}
                      {review.userId === user?.uid && " (You)"}
                    </strong>

                    <span className="rr-muted">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  <div
                    className="rr-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {renderStars(review.rating)}
                  </div>

                  <p className="rr-comment">{review.comment}</p>

                  {review.userId === user?.uid && (
                    <div className="rr-actions">
                      <button
                        type="button"
                        className="rr-secondary-button"
                        onClick={() => handleEdit(review)}
                        disabled={submitting}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="rr-delete-button"
                        onClick={handleDelete}
                        disabled={submitting}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default RatingsAndReviews;
