import { Link } from "react-router-dom";
import { POST_CATEGORIES } from "../constants/postCategories";

const categories = POST_CATEGORIES;

const footerLinkClass = "text-sm text-muted transition-colors hover:text-accent";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-paper2">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <div className="max-w-sm">
            <Link to="/" className="font-serif text-2xl font-semibold tracking-tight text-ink">
              Prashant&apos;s <span className="italic text-accent">Journal</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Articles and notes on web development, programming, software engineering, and the ideas shaping technology.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Publication</h2>
            <nav aria-label="Footer publication links" className="flex flex-col items-start gap-3">
              <Link to="/" className={footerLinkClass}>Latest stories</Link>
              <Link to="/search" className={footerLinkClass}>Article archive</Link>
              <Link to="/about" className={footerLinkClass}>About the journal</Link>
            </nav>
          </div>

          <div>
            <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Topics</h2>
            <nav aria-label="Footer topic links" className="grid grid-cols-2 gap-x-5 gap-y-3">
              {categories.map((category) => (
                <Link key={category.value} to={`/search?category=${category.value}`} className={footerLinkClass}>
                  {category.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <p className="text-xs text-muted">© {new Date().getFullYear()} Prashant&apos;s Journal. All rights reserved.</p>
          <Link to="/search" className="text-xs font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent">
            Explore the archive <i className="fa-solid fa-arrow-right ml-1" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
