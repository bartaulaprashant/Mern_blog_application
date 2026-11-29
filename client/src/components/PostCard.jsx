import { Link } from "react-router-dom";
import BookmarkButton from "./BookmarkButton";
import { formatCategory } from "../constants/postCategories";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const stripHtml = (html = "") => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

const readMinutes = (content = "") =>
  Math.max(1, Math.round(stripHtml(content).length / 200));

export default function PostCard({ post }) {
  const excerpt = stripHtml(post.content).slice(0, 140);

  return (
    <article className="group flex flex-col bg-card border border-line rounded-sm overflow-hidden hover:shadow-[0_10px_36px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all duration-300 animate-fade-up">
      <Link to={`/post/${post.slug}`} className="relative block overflow-hidden">
        <img
          src={post.image}
          alt={post.title}
          className="h-56 w-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
        />
        <span className="absolute top-3 left-3 bg-card text-ink text-[10px] font-semibold uppercase tracking-[0.15em] px-3 py-1 rounded-full">
          {formatCategory(post.category)}
        </span>
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted mb-3">
          <span>{formatDate(post.createdAt)}</span>
          <span className="w-1 h-1 rounded-full bg-line" />
          <span>{readMinutes(post.content)} min read</span>
        </div>

        <Link to={`/post/${post.slug}`}>
          <h3 className="font-serif text-[1.35rem] font-semibold leading-snug text-ink group-hover:text-accent transition-colors line-clamp-2">
            {post.title}
          </h3>
        </Link>

        {excerpt && (
          <p className="mt-2.5 text-sm text-muted leading-relaxed line-clamp-2">
            {excerpt}
            {stripHtml(post.content).length > 140 ? "…" : ""}
          </p>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between">
          <Link
            to={`/post/${post.slug}`}
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink group-hover:text-accent transition-colors"
          >
            Read article
            <i className="fa-solid fa-arrow-right text-[10px] transition-transform group-hover:translate-x-1"></i>
          </Link>
          <BookmarkButton postId={post._id} compact />
        </div>
      </div>
    </article>
  );
}
