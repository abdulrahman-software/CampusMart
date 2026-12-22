import Link from "next/link";
import { Suspense } from "react";
import { Navigation } from "./_components/Navigation";
import { SearchBox } from "./_components/SearchBox";

export default function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/">CampusMart</Link>
        <Navigation />
        <Suspense fallback={<div className="search-box"><input aria-label="Search products" disabled /></div>}>
          <SearchBox />
        </Suspense>
        <Link href="/account">Account</Link>
        <Link href="/login">Sign in</Link>
      </header>
      {children}
      <footer className="site-footer">
        <p>CampusMart · A marketplace for the campus community</p>
      </footer>
    </>
  );
}
