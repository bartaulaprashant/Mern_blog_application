import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signoutSuccess } from "../redux/user/userSlice";
import { toggleTheme } from "../redux/theme/themeSlice";
import { POST_CATEGORIES } from "../constants/postCategories";

const primaryLinks = [
  { label: "Home", to: "/" },
  { label: "Archive", to: "/search" },
  { label: "About", to: "/about" },
];

const categories = POST_CATEGORIES;

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { theme } = useSelector((state) => state.theme);
  const { currentUser } = useSelector((state) => state.user);
  const isAdmin = Boolean(currentUser?.validUser?.isAdmin);
  const profilePicture = currentUser?.validUser?.profilePicture;
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get("searchTerm") || "");
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      const response = await fetch("/api/user/signout", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        console.error(data.message || "Unable to sign out.");
        return;
      }
      dispatch(signoutSuccess());
      setAccountMenuOpen(false);
      navigate("/sign-in");
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const term = searchTerm.trim();
    navigate(term ? `/search?${new URLSearchParams({ searchTerm: term })}` : "/search");
    setMobileMenuOpen(false);
  };

  const isPrimaryActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/search") return location.pathname === "/search";
    return location.pathname === path;
  };

  const primaryLinkClass = (active) =>
    `relative py-3 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-accent after:absolute after:bottom-0 after:left-0 after:h-px after:bg-accent after:transition-all ${
      active ? "text-ink after:w-full" : "text-muted after:w-0 hover:after:w-full"
    }`;

  const categoryLinkClass =
    "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <div className="h-[3px] w-full bg-accent" />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex min-h-[68px] items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="Prashant's Journal home">
            <span className="font-serif text-[23px] font-semibold tracking-tight sm:text-[26px]">
              Prashant&apos;s <span className="italic text-accent">Journal</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            {primaryLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={isPrimaryActive(link.to) ? "page" : undefined}
                className={primaryLinkClass(isPrimaryActive(link.to))}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <form
              onSubmit={handleSearch}
              role="search"
              className="hidden items-center rounded-full border border-line bg-card px-3.5 py-2 transition-colors focus-within:border-accent md:flex"
            >
              <input
                type="search"
                aria-label="Search articles"
                placeholder="Search articles…"
                className="w-32 bg-transparent text-sm text-ink outline-none placeholder:text-muted lg:w-40"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <button type="submit" aria-label="Submit search" className="text-muted transition-colors hover:text-accent">
                <i className="fa-solid fa-magnifying-glass text-sm" />
              </button>
            </form>

            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent"
              onClick={() => dispatch(toggleTheme())}
            >
              <i className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"}`} />
            </button>

            {isAdmin && (
              <Link
                to="/create-post"
                className="hidden items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition-colors hover:bg-accent sm:inline-flex"
              >
                <i className="fa-solid fa-pen-to-square" />
                Write
              </Link>
            )}

            {!currentUser ? (
              <Link
                to="/sign-in"
                className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent sm:inline-flex"
              >
                Sign in
              </Link>
            ) : (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-line bg-paper2 text-ink transition-colors hover:border-accent"
                >
                  {profilePicture ? (
                    <img src={profilePicture} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <i className="fa-solid fa-user text-sm" />
                  )}
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-xl border border-line bg-card py-2 shadow-xl">
                    <Link to="/dashboard?tab=profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink transition-colors hover:bg-paper2" onClick={() => setAccountMenuOpen(false)}>
                      <i className="fa-solid fa-user w-4 text-center text-muted" /> Profile
                    </Link>
                    <Link to="/dashboard?tab=dash" className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink transition-colors hover:bg-paper2" onClick={() => setAccountMenuOpen(false)}>
                      <i className="fa-solid fa-gauge w-4 text-center text-muted" /> Dashboard
                    </Link>
                    <button type="button" onClick={handleSignOut} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-accent transition-colors hover:bg-paper2">
                      <i className="fa-solid fa-right-from-bracket w-4 text-center" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            <Link to="/search" aria-label="Open article search" className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-accent md:hidden">
              <i className="fa-solid fa-magnifying-glass" />
            </Link>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-9 w-9 items-center justify-center text-lg text-ink lg:hidden"
            >
              <i className={`fa-solid ${mobileMenuOpen ? "fa-xmark" : "fa-bars"}`} />
            </button>
          </div>
        </div>

        <div className="hidden border-t border-line lg:block">
          <nav aria-label="Article categories" className="flex items-center justify-center gap-7 overflow-x-auto py-3">
            {categories.map((category) => (
              <Link key={category.value} to={`/search?category=${category.value}`} className={categoryLinkClass}>
                {category.label}
              </Link>
            ))}
          </nav>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-line py-4 lg:hidden">
            <nav aria-label="Mobile main navigation" className="grid grid-cols-2 gap-x-5 gap-y-1">
              {primaryLinks.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMobileMenuOpen(false)} className="rounded-md px-2 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper2 hover:text-accent">
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/create-post" onClick={() => setMobileMenuOpen(false)} className="rounded-md px-2 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-paper2">
                  <i className="fa-solid fa-pen-to-square mr-2" /> Create post
                </Link>
              )}
              {!currentUser && (
                <Link to="/sign-in" onClick={() => setMobileMenuOpen(false)} className="rounded-md px-2 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper2 hover:text-accent">
                  Sign in
                </Link>
              )}
            </nav>

            <div className="mt-3 border-t border-line pt-3">
              <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Browse topics</p>
              <nav aria-label="Mobile article categories" className="grid grid-cols-2 gap-x-5 gap-y-1">
                {categories.map((category) => (
                  <Link key={category.value} to={`/search?category=${category.value}`} onClick={() => setMobileMenuOpen(false)} className="rounded-md px-2 py-2 text-sm text-muted transition-colors hover:bg-paper2 hover:text-accent">
                    {category.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
