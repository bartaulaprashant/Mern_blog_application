import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PostCard from "../components/PostCard";
import { POST_CATEGORIES } from "../constants/postCategories";

const categories = [
  ...POST_CATEGORIES,
  // Keep older category values searchable for existing articles.
  { value: "reactjs", label: "React JS (legacy)" },
  { value: "nextjs", label: "Next JS (legacy)" },
];

export default function Search() {
  const [sidebarData, setSidebarData] = useState({
    searchTerm: "",
    sort: "desc",
    category: "uncategorized",
  });

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showMore, setShowMore] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get("searchTerm");
    const sortFromUrl = urlParams.get("sort");
    const categoryFromUrl = urlParams.get("category");

    if (searchTermFromUrl || sortFromUrl || categoryFromUrl) {
      setSidebarData({
        searchTerm: searchTermFromUrl || "",
        sort: sortFromUrl || "desc",
        category: categoryFromUrl || "uncategorized",
      });
    }

    const fetchPosts = async () => {
      try {
        setLoading(true);
        const searchQuery = urlParams.toString();
        const res = await fetch(`/api/post/getposts?${searchQuery}`);
        const data = await res.json();
        if (res.ok) {
          setPosts(data.posts);
          setShowMore(data.posts.length < data.totalPosts);
        }
        setLoading(false);
      } catch (error) {
        console.log(error.message);
        setLoading(false);
      }
    };
    fetchPosts();
  }, [location.search]);

  const handleChange = (e) => {
    if (e.target.id === "searchTerm") {
      setSidebarData({ ...sidebarData, searchTerm: e.target.value });
    }
    if (e.target.id === "sort") {
      setSidebarData({ ...sidebarData, sort: e.target.value || "desc" });
    }
    if (e.target.id === "category") {
      setSidebarData({ ...sidebarData, category: e.target.value || "uncategorized" });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(location.search);
    urlParams.set("searchTerm", sidebarData.searchTerm);
    urlParams.set("sort", sidebarData.sort);
    urlParams.set("category", sidebarData.category);
    navigate(`/search?${urlParams.toString()}`);
  };

  const handleShowMore = async () => {
    const startIndex = posts.length;
    const urlParams = new URLSearchParams(location.search);
    urlParams.set("startIndex", startIndex);
    const res = await fetch(`/api/post/getposts?${urlParams.toString()}`);
    const data = await res.json();
    if (res.ok) {
      setPosts([...posts, ...data.posts]);
      setShowMore(startIndex + data.posts.length < data.totalPosts);
    }
  };

  const inputCls =
    "w-full bg-card border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";
  const labelCls =
    "block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2";

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 animate-fade-up">
      <div className="flex flex-col md:flex-row gap-10">
        {/* filters */}
        <aside className="md:w-64 shrink-0">
          <div className="md:sticky md:top-24 bg-card border border-line rounded-sm p-6">
            <h2 className="font-serif text-xl font-semibold mb-6">Refine</h2>
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="searchTerm" className={labelCls}>Search</label>
                <input
                  type="text"
                  placeholder="Keywords…"
                  id="searchTerm"
                  value={sidebarData.searchTerm}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="sort" className={labelCls}>Sort by</label>
                <select id="sort" value={sidebarData.sort} onChange={handleChange} className={inputCls}>
                  <option value="desc">Latest first</option>
                  <option value="asc">Oldest first</option>
                </select>
              </div>
              <div>
                <label htmlFor="category" className={labelCls}>Category</label>
                <select id="category" value={sidebarData.category} onChange={handleChange} className={inputCls}>
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="mt-1 bg-ink text-paper px-4 py-2.5 rounded-md text-sm font-medium hover:bg-accent transition-colors"
              >
                Apply filters
              </button>
            </form>
          </div>
        </aside>

        {/* results */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between border-b border-line pb-4 mb-8">
            <h1 className="font-serif text-3xl font-semibold">The archive</h1>
            {!loading && (
              <span className="text-sm text-muted">
                {posts.length} {posts.length === 1 ? "story" : "stories"}
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {!loading && posts.length === 0 && (
              <div className="col-span-full text-center py-20 border border-dashed border-line rounded-sm">
                <p className="font-serif text-2xl italic text-muted">
                  Nothing matches those filters.
                </p>
                <p className="mt-2 text-sm text-muted">
                  Try a different search term or category.
                </p>
              </div>
            )}
            {loading && (
              <div className="col-span-full flex justify-center py-20">
                <i className="fa-solid fa-feather text-2xl text-accent animate-pulse"></i>
              </div>
            )}
            {!loading && posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>

          {showMore && !loading && (
            <div className="mt-10 text-center">
              <button
                onClick={handleShowMore}
                className="border border-ink text-ink px-6 py-2.5 rounded-full text-sm font-medium hover:bg-ink hover:text-paper transition-colors"
              >
                Load more stories
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
