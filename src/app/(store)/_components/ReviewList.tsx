import { getProductReviews } from "@/lib/catalogue";
import { ReviewForm } from "./ReviewForm";

export async function ReviewList({ productId }: { productId: string }) {
  const reviews = await getProductReviews(productId);
  return (
    <section aria-labelledby="reviews-title">
      <h2 id="reviews-title">Reviews</h2>
      {reviews.length === 0 ? <p>No reviews yet.</p> : (
        <ul className="review-list">
          {reviews.map((review) => (
            <li className="card" key={review.id}>
              <strong>{review.user.name}</strong>
              <span aria-label={`${review.rating} out of 5 stars`}> · {review.rating}/5</span>
              <p>{review.body}</p>
            </li>
          ))}
        </ul>
      )}
      <ReviewForm productId={productId} />
    </section>
  );
}
