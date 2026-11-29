import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import CommentSection from "../components/CommentSection";
import PostCard from "../components/PostCard";
import BookmarkButton from "../components/BookmarkButton";
import { POST_CATEGORIES, formatCategory } from "../constants/postCategories";
import { sanitizeHtml } from "../utils/sanitizeHtml";

const stripHtml = (html = "") => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

export default function PostPage() {
  const { postSlug } = useParams();
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [author, setAuthor] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [helpfulVote, setHelpfulVote] = useState(null);
  const articleRef = useRef(null);

  /* ---------- data ---------- */
  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setPost(null);
        const res = await fetch(`/api/post/getposts?slug=${postSlug}`);
        const data = await res.json();
        if (!res.ok) {
          setLoading(false);
          return;
        }
        setPost(data.posts[0]);
        setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    fetchPost();
    setProgress(0);
  }, [postSlug]);

  useEffect(() => {
    if (!post?._id) return;
    let visitorId = sessionStorage.getItem("blog_visitor_id");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      sessionStorage.setItem("blog_visitor_id", visitorId);
    }
    fetch(`/api/post/view/${post._id}`, { method: "POST", headers: { "x-visitor-id": visitorId } }).catch(() => {});
  }, [post?._id]);

  useEffect(() => {
    if (!post) return;
    const fetchAuthor = async () => {
      try {
        const res = await fetch(`/api/user/${post.userId}`);
        const data = await res.json();
        if (res.ok) setAuthor(data.users);
      } catch {
        // ignore
      }
    };
    const fetchRelated = async () => {
      try {
        const res = await fetch(
          `/api/post/getposts?category=${encodeURIComponent(post.category)}&limit=4`
        );
        const data = await res.json();
        if (res.ok) {
          setRelatedPosts(
            data.posts.filter((p) => p.slug !== post.slug).slice(0, 3)
          );
        }
      } catch {
        // ignore
      }
    };
    const fetchRecent = async () => {
      try {
        const res = await fetch(`/api/post/getposts?limit=5`);
        const data = await res.json();
        if (res.ok) {
          setRecentPosts(data.posts.filter((p) => p.slug !== post.slug).slice(0, 4));
        }
      } catch {
        // ignore
      }
    };
    fetchAuthor();
    fetchRelated();
    fetchRecent();
    setHelpfulVote(localStorage.getItem(`helpful_${post.slug}`));
  }, [post]);

  /* ---------- reading progress ---------- */
  useEffect(() => {
    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      setProgress(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener("scroll", updateProgress);
  }, [post]);

  /* ---------- inject heading ids + build TOC ---------- */
  const { articleHtml, toc } = useMemo(() => {
    if (!post?.content) return { articleHtml: "", toc: [] };
    const safeContent = sanitizeHtml(post.content);
    const doc = new DOMParser().parseFromString(safeContent, "text/html");
    const items = [];
    doc.querySelectorAll("h2, h3").forEach((h, i) => {
      const id = `section-${i}`;
      h.id = id;
      items.push({ id, text: h.textContent.trim(), level: h.tagName });
    });
    return { articleHtml: doc.body.innerHTML, toc: items };
  }, [post]);

  /* ---------- helpers ---------- */
  const readMinutes = useMemo(
    () => Math.max(1, Math.round(stripHtml(post?.content).length / 200)),
    [post]
  );

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = post ? `${post.title} — Prashant's Journal` : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
        // ignore
      }
  };

  const voteHelpful = (vote) => {
    setHelpfulVote(vote);
    localStorage.setItem(`helpful_${post.slug}`, vote);
  };


  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <i className="fa-solid fa-feather text-3xl text-accent animate-pulse"></i>
          <p className="font-serif italic text-muted">Loading the story…</p>
        </div>
      </div>
    );

  if (!post)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <p className="font-serif text-3xl italic text-muted">
          This story has wandered off.
        </p>
        <Link to="/" className="text-accent font-medium hover:underline">
          ← Back to the journal
        </Link>
      </div>
    );

  return (
    <div className="animate-fade-up">
      {/* reading progress */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60]">
        <div
          className="h-full bg-accent transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-4">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-10">
          {/* ============ main column ============ */}
          <article className="max-w-[720px] w-full mx-auto" ref={articleRef}>
            {/* kicker + title */}
            <div className="text-center">
              <Link
                to={`/search?category=${post.category}`}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent hover:underline"
              >
                {formatCategory(post.category)}
              </Link>
              <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold leading-[1.12] tracking-tight">
                {post.title}
              </h1>

              <div className="mt-6 flex items-center justify-center gap-3 text-sm text-muted flex-wrap">
                <span className="w-8 h-px bg-line hidden sm:block" />
                <span>
                  {new Date(post.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="w-1 h-1 rounded-full bg-line" />
                <span>{readMinutes} min read</span>
                <span className="w-8 h-px bg-line hidden sm:block" />
              </div>
            </div>

            {/* hero image */}
            <figure className="mt-8">
              <img
                src={post.image}
                alt={post.title}
                className="w-full max-h-[520px] object-cover rounded-sm border border-line"
              />
            </figure>

            {/* body */}
            <div
              dangerouslySetInnerHTML={{ __html: articleHtml }}
              className="post-content mt-8"
            ></div>

            {/* tags */}
            <div className="mt-8 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mr-1">
                Filed under
              </span>
              <Link
                to={`/search?category=${encodeURIComponent(post.category)}`}
                className="text-xs font-medium border border-line rounded-full px-3 py-1 text-ink hover:border-accent hover:text-accent transition-colors"
              >
                {formatCategory(post.category)}
              </Link>
            </div>

            {/* share bar */}
            <div className="mt-6 pt-5 border-t border-line">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-3">
                Share this story
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyLink}
                  className="flex items-center gap-2 border border-line rounded-full px-4 py-2 text-sm text-ink hover:border-accent hover:text-accent transition-colors"
                >
                  <i className={`fa-solid ${copied ? "fa-check text-green-600" : "fa-link"}`}></i>
                  {copied ? "Copied" : "Copy link"}
                </button>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-muted hover:text-ink hover:border-ink transition-colors"
                  aria-label="Share on X"
                >
                  <i className="fa-brands fa-x-twitter"></i>
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-muted hover:text-ink hover:border-ink transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <i className="fa-brands fa-linkedin-in"></i>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-muted hover:text-ink hover:border-ink transition-colors"
                  aria-label="Share on Facebook"
                >
                  <i className="fa-brands fa-facebook-f"></i>
                </a>
              </div>
            </div>

            {/* helpful widget */}
            <div className="mt-6 bg-card border border-line rounded-sm p-6 text-center">
              <p className="font-serif text-lg font-semibold">
                Was this story worth your time?
              </p>
              {!helpfulVote ? (
                <div className="mt-4 flex justify-center gap-3">
                  <button
                    onClick={() => voteHelpful("yes")}
                    className="flex items-center gap-2 border border-line rounded-full px-5 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors"
                  >
                    <i className="fa-regular fa-thumbs-up"></i> Yes
                  </button>
                  <button
                    onClick={() => voteHelpful("no")}
                    className="flex items-center gap-2 border border-line rounded-full px-5 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors"
                  >
                    <i className="fa-regular fa-thumbs-down"></i> No
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted italic font-serif">
                  Thanks for the feedback.
                </p>
              )}
            </div>

            {/* author card */}
            <div className="mt-6 flex items-center gap-5 border border-line rounded-sm p-6 bg-paper2">
              <img
                src={author?.profilePicture}
                alt={author?.username}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-line shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">
                  Written by
                </p>
                <p className="font-serif text-xl font-semibold truncate">
                  {author ? author.username : "The Author"}
                </p>
                <p className="text-sm text-muted mt-1 leading-relaxed">
                  Writing about MERN stacks, frontend craft, and whatever I'm
                  learning that week.
                </p>
              </div>
              <Link
                to={`/search?userId=${post.userId}`}
                className="shrink-0 px-4 py-2 rounded-full text-sm font-medium border border-line text-ink hover:border-accent hover:text-accent transition-colors"
              >
                More by author
              </Link>
            </div>

            {/* bookmark CTA */}
            <div className="mt-6 border-y-2 border-ink py-8 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                Keep for later
              </p>
              <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold">
                Want to revisit this story?
              </h3>
              <p className="mt-2 text-sm text-muted">
                Save it to your bookmarks and find it in your reading space.
              </p>
              <div className="mt-5 flex justify-center">
                <BookmarkButton postId={post._id} />
              </div>
            </div>
          </article>

          {/* ============ sidebar ============ */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-8">
              {/* table of contents */}
              {toc.length > 0 && (
                <nav>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted mb-4">
                    On this page
                  </p>
                  <div className="border-l border-line">
                    {toc.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block pl-4 py-1.5 text-sm text-muted hover:text-accent transition-colors leading-snug ${
                          item.level === "H3" ? "pl-7 text-[13px]" : ""
                        }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </div>
                </nav>
              )}

              {/* recent stories */}
              {recentPosts.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted mb-4">
                    Recent stories
                  </p>
                  <div className="flex flex-col gap-5">
                    {recentPosts.map((p) => (
                      <Link
                        key={p._id}
                        to={`/post/${p.slug}`}
                        className="group flex gap-4 items-start"
                      >
                        <img
                          src={p.image}
                          alt={p.title}
                          className="h-20 w-24 object-cover rounded-sm shrink-0 border border-line group-hover:border-accent transition-colors"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent mb-0.5">
                            {p.category}
                          </p>
                          <p className="font-serif text-base font-medium leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                            {p.title}
                          </p>
                          <p className="text-xs text-muted mt-1.5">
                            {new Date(p.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* topics */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted mb-4">
                  Topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {POST_CATEGORIES.map(({ value: c, label }) => (
                    <Link
                      key={c}
                      to={`/search?category=${c}`}
                      className="text-xs font-medium border border-line rounded-full px-3.5 py-1.5 text-[13px] text-muted hover:text-accent hover:border-accent transition-colors capitalize"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <CommentSection postId={post._id} />

      {/* more in category */}
      {relatedPosts.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-8">
          <div className="flex items-end justify-between border-b border-line pb-4 mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              More in {formatCategory(post.category)}
            </h2>
            <Link
              to={`/search?category=${post.category}`}
              className="text-[13px] font-semibold uppercase tracking-[0.1em] text-muted hover:text-accent transition-colors"
            >
              View all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedPosts.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

