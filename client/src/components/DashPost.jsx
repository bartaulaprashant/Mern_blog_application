import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatCategory } from "../constants/postCategories";

export default function DashPost() {
  const { currentUser } = useSelector((state) => state.user);
  const [posts, setPosts] = useState([]);
  const [showMore, setShowMore] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(
          `/api/post/admin?limit=20${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`,
          { headers: { "Content-Type": "application/json" } }
        );
        const data = await res.json();
        if (res.ok) {
          setPosts(data.posts);
          setShowMore(data.posts.length < data.totalPosts);
        }
      } catch (err) {
        console.log(err.message);
      }
    };

    if (currentUser.validUser.isAdmin) fetchPosts();
  }, [currentUser.validUser._id, statusFilter]);

  const handleShowMore = async () => {
    const startIndex = posts.length;
    try {
      const res = await fetch(
        `/api/post/admin?startIndex=${startIndex}&limit=20${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`
      );
      const data = await res.json();
      if (res.ok) {
        setPosts([...posts, ...data.posts]);
        if (startIndex + data.posts.length >= data.totalPosts) setShowMore(false);
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const handlePostDelete = async (postId) => {
    if (!window.confirm("Delete this story permanently?")) return;
    try {
      const res = await fetch(
        `/api/post/deletepost/${postId}/${currentUser.validUser._id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        console.log(data.message);
      } else {
        setPosts(posts.filter((post) => post._id !== postId));
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const th =
    "px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted whitespace-nowrap";
  const td = "px-5 py-4 align-middle";

  return (
    <div className="flex-grow px-6 sm:px-10 py-8 overflow-x-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl font-semibold">Stories</h1><p className="text-sm text-muted mt-1">Manage published stories, drafts and scheduled posts.</p></div>
        <Link
          to="/create-post"
          className="bg-ink text-paper px-4 py-2 rounded-full text-sm font-medium hover:bg-accent transition-colors"
        >
          + New story
        </Link>
      </div>

      <div className="mb-4 flex justify-end">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-card border border-line rounded-md px-3 py-2 text-sm">
          <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option><option value="scheduled">Scheduled</option>
        </select>
      </div>
      {currentUser.validUser.isAdmin && posts.length > 0 ? (
        <>
          <div className="bg-card border border-line rounded-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper2">
                <tr>
                  <th className={th}>Updated</th>
                  <th className={th}>Image</th>
                  <th className={th}>Title</th>
                  <th className={th}>Category</th>
                  <th className={th}>Status</th>
                  <th className={th}>Views</th>
                  <th className={th}>Edit</th>
                  <th className={th}>Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {posts.map((post) => (
                  <tr key={post._id} className="hover:bg-paper2 transition-colors">
                    <td className={`${td} text-muted whitespace-nowrap`}>
                      {new Date(post.updatedAt).toLocaleDateString()}
                    </td>
                    <td className={td}>
                      {post.status === "published" ? <Link to={`/post/${post.slug}`}><img src={post.image} alt={post.title} className="h-12 w-20 object-cover rounded-sm" /></Link> : <img src={post.image} alt={post.title} className="h-12 w-20 object-cover rounded-sm" />}
                    </td>
                    <td className={`${td} font-medium max-w-[280px] truncate`}>
                      {post.status === "published" ? <Link to={`/post/${post.slug}`} className="hover:text-accent transition-colors">{post.title.trim()}</Link> : <span>{post.title.trim()}</span>}
                    </td>
                    <td className={`${td} text-muted`}>{formatCategory(post.category)}</td>
                    <td className={`${td} text-xs capitalize`}>{post.status || "published"}{post.status === "scheduled" && post.scheduledAt ? <p className="text-muted mt-1">{new Date(post.scheduledAt).toLocaleString()}</p> : null}</td>
                    <td className={`${td} tabular-nums text-muted`}>{post.viewCount || 0}</td>
                    <td className={td}>
                      <Link
                        to={`/update-post/${post._id}`}
                        className="text-accent hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                    <td className={td}>
                      <button
                        onClick={() => handlePostDelete(post._id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showMore && (
            <button
              onClick={handleShowMore}
              className="mt-6 w-full border border-line rounded-md py-3 text-sm font-medium text-muted hover:text-ink hover:border-ink transition-colors"
            >
              Show more
            </button>
          )}
        </>
      ) : (
        <div className="text-center py-24 border border-dashed border-line rounded-sm">
          <p className="font-serif text-2xl italic text-muted">No stories in this status.</p>
          <Link
            to="/create-post"
            className="mt-4 inline-block text-accent font-medium hover:underline"
          >
            Write your first story →
          </Link>
        </div>
      )}
    </div>
  );
}
