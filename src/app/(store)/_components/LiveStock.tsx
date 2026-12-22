"use client";

import { useEffect, useState } from "react";

export function LiveStock({ productId, initialStock }: { productId: string; initialStock: number }) {
  const [stock, setStock] = useState(initialStock);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const refresh = async () => {
      const response = await fetch(`/api/products/${productId}/stock`, { cache: "no-store" });
      if (response.status === 404) {
        setUnavailable(true);
        return;
      }
      if (!response.ok) throw new Error("Could not refresh stock status.");
      const result: { stock: number } = await response.json();
      setStock(result.stock);
    };
    const interval = window.setInterval(() => {
      void refresh().catch((error: unknown) => console.error("Stock refresh failed", error));
    }, 10_000);
    return () => window.clearInterval(interval);
  }, [productId]);

  if (unavailable) return <p role="status">This product is no longer available.</p>;
  return <p aria-live="polite" className="stock-status" role="status">{stock} in stock</p>;
}
