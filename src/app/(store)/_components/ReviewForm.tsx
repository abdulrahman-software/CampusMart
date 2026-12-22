"use client";

import { useActionState } from "react";
import { postReview } from "@/app/actions";

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(postReview, {});
  return (
    <form action={action} className="review-form">
      <h3>Write a review</h3>
      <input name="productId" type="hidden" value={productId} />
      <label htmlFor={`review-rating-${productId}`}>Rating</label>
      <select className="input" id={`review-rating-${productId}`} name="rating" required>
        <option value="">Choose rating</option>
        {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} out of 5</option>)}
      </select>
      <label htmlFor={`review-body-${productId}`}>Review</label>
      <textarea className="input" id={`review-body-${productId}`} maxLength={2000} minLength={5} name="body" required rows={4} />
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="notice" role="status">{state.success}</p>}
      <button className="btn" disabled={pending}>{pending ? "Posting..." : "Post review"}</button>
    </form>
  );
}
