"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Suggestion = { id: string; title: string };

export function SearchBox() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  return (
    <SearchBoxForm
      initialQuery={searchParams.get("q") ?? ""}
      key={`${pathname}:${search}`}
      pathname={pathname}
      search={search}
    />
  );
}

function SearchBoxForm({
  initialQuery,
  pathname,
  search,
}: {
  initialQuery: string;
  pathname: string;
  search: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<{ query: string; items: Suggestion[] }>({ query: "", items: [] });

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/products?q=${encodeURIComponent(value)}&limit=5`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Suggestion request failed with status ${response.status}.`);
        const data: { items: Suggestion[] } = await response.json();
        setResult({ query: value, items: data.items });
      } catch (error) {
        if (!controller.signal.aborted) console.error("Product suggestions failed", error);
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(search);
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    params.delete("cursor");
    router.replace(`/products${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  return (
    <div className="search-box">
      <form onSubmit={submit} role="search">
        <label className="sr-only" htmlFor="marketplace-search">Search products</label>
        <input
          autoComplete="off"
          id="marketplace-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products"
          value={query}
        />
        <button aria-label="Search" type="submit">Search</button>
      </form>
      {pathname === "/products" && result.query === query.trim() && result.items.length > 0 && (
        <ul className="search-suggestions">
          {result.items.map((item) => (
            <li key={item.id}><Link href={`/products/${item.id}`}>{item.title}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
