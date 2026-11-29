import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { POST_CATEGORIES } from "../constants/postCategories";

const topicDescriptions = {
  "web-development": "Frontend, backend, and the modern web.",
  programming: "Languages, tools, and practical techniques.",
  "software-engineering": "Architecture, quality, and building at scale.",
  technology: "Ideas and developments shaping the industry.",
  tutorials: "Step-by-step guides and hands-on learning.",
  "opinions-insights": "Perspectives on the craft of making software.",
};
const topics = POST_CATEGORIES.map((category) => ({
  ...category,
  description: topicDescriptions[category.value] || "Explore articles and practical insights.",
}));

const stripHtml = (content = "") =>
  content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const formatDate = (dateValue) => {
  if (!dateValue) return "Recently published";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Recently published";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

function FeaturedStory({ post }) {
  const excerpt = stripHtml(post.content);

  return (
    <article className="grid overflow-hidden rounded-sm border border-line bg-card md:grid-cols-[1.08fr_0.92fr]">
      <Link
        to={`/post/${post.slug}`}
        aria-label={`Read ${post.title}`}
        className="group relative block min-h-[260px] overflow-hidden bg-paper2 md:min-h-[390px]"
      >
        {post.image ? (
          <img
            src={post.image}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex h-full min-h-[260px] items-center justify-center text-muted">
            <i className="fa-regular fa-image text-4xl" aria-hidden="true" />
          </div>
        )}
      </Link>

      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <div className="mb-4 flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          <span className="text-accent">Lead story</span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
          <span>{post.category || "Uncategorized"}</span>
        </div>

        <Link to={`/post/${post.slug}`} className="group">
          <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-ink transition-colors group-hover:text-accent sm:text-4xl">
            {post.title}
          </h2>
        </Link>

        {excerpt && (
          <p className="mt-4 line-clamp-4 text-sm leading-7 text-muted sm:text-base">
            {excerpt}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <time dateTime={post.createdAt} className="text-xs text-muted">
            {formatDate(post.createdAt)}
          </time>
          <Link
            to={`/post/${post.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent"
          >
            Read the story
            <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function StoryCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-sm border border-line bg-card"
    >
      <div className="h-52 animate-pulse bg-paper2" />
      <div className="space-y-4 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-paper2" />
        <div className="h-6 w-5/6 animate-pulse rounded bg-paper2" />
        <div className="h-4 w-full animate-pulse rounded bg-paper2" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-paper2" />
      </div>
    </div>
  );
}

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPosts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/post/getposts?limit=7", {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load the latest stories.");
        }

        setPosts(Array.isArray(data.posts) ? data.posts : []);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load the latest stories.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchPosts();
    return () => controller.abort();
  }, [retryCount]);

  const [leadStory, ...latestStories] = posts;

  return (
    <main className="animate-fade-up">
      {/* Publication introduction */}
      <section className="mx-auto max-w-[1200px] px-4 pb-9 pt-12 text-center sm:px-6 sm:pt-16">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-accent sm:text-xs">
          A publication on technology and engineering
        </p>
        <h1 className="mx-auto max-w-4xl font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-7xl">
          Thoughtful writing for
          <br className="hidden sm:block" />
          <span className="italic text-accent">people who build.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          Explore practical tutorials, engineering ideas, and perspectives on
          the tools and practices shaping modern software.
        </p>
        <Link
          to="/search"
          className="mt-7 inline-flex items-center gap-2 border-b border-accent pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:text-accent"
        >
          Explore the archive
          <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
        </Link>
      </section>

      {/* Topic directory */}
      <section className="mx-auto max-w-[1200px] px-4 pb-12 sm:px-6">
        <div className="border-y border-line py-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
              Browse by topic
            </h2>
            <Link
              to="/search"
              className="text-xs font-medium text-muted transition-colors hover:text-accent"
            >
              All stories
            </Link>
          </div>
          <nav aria-label="Browse article topics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <Link
                key={topic.value}
                to={`/search?category=${topic.value}`}
                className="group flex items-start justify-between gap-4 rounded-sm border border-transparent px-3 py-3 transition-colors hover:border-line hover:bg-card"
              >
                <span>
                  <span className="block font-serif text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                    {topic.label}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted">
                    {topic.description}
                  </span>
                </span>
                <i
                  className="fa-solid fa-arrow-up-right-from-square mt-1 text-[10px] text-muted transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Latest published content */}
      <section className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-6">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              The latest
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Recent stories
            </h2>
          </div>
          <Link
            to="/search"
            className="shrink-0 pb-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:text-accent"
          >
            View archive <span aria-hidden="true">→</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <StoryCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-sm border border-line bg-card px-6 py-12 text-center">
            <p className="font-serif text-2xl text-ink">Stories couldn’t be loaded.</p>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-sm border border-dashed border-line px-6 py-16 text-center">
            <i className="fa-regular fa-newspaper text-3xl text-muted" aria-hidden="true" />
            <p className="mt-4 font-serif text-2xl italic text-ink">
              No stories published yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              New articles will appear here when they are published. In the
              meantime, explore the publication’s topics and archive.
            </p>
            <Link
              to="/search"
              className="mt-5 inline-flex text-xs font-semibold uppercase tracking-[0.12em] text-accent hover:underline"
            >
              Browse the archive
            </Link>
          </div>
        ) : (
          <>
            <FeaturedStory post={leadStory} />

            {latestStories.length > 0 ? (
              <div className="mt-9">
                <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    More recent stories
                  </h3>
                  <span className="text-xs text-muted">
                    {latestStories.length} {latestStories.length === 1 ? "article" : "articles"}
                  </span>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {latestStories.map((post) => (
                    <PostCard key={post._id} post={post} />
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-6 text-center text-sm text-muted">
                You’re all caught up. More stories will appear here as they’re published.
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
