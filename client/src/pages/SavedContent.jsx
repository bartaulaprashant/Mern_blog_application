import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatCategory } from "../constants/postCategories";

export default function SavedContent() {
  const [bookmarks, setBookmarks] = useState([]);
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [bookmarkResponse, listResponse] = await Promise.all([
        fetch("/api/bookmarks"), fetch("/api/bookmarks/lists"),
      ]);
      const [bookmarkData, listData] = await Promise.all([bookmarkResponse.json(), listResponse.json()]);
      if (!bookmarkResponse.ok || !listResponse.ok) throw new Error(bookmarkData.message || listData.message || "Unable to load saved stories.");
      setBookmarks(bookmarkData.bookmarks || []);
      setLists(listData.lists || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const createList = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/bookmarks/lists", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not create list.");
      setName(""); setDescription(""); await load();
    } catch (err) { setError(err.message); }
  };

  const removeBookmark = async (postId) => {
    const response = await fetch(`/api/bookmarks/${postId}`, { method: "DELETE" });
    if (response.ok) setBookmarks((items) => items.filter((item) => item.postId?._id !== postId));
  };

  const addToList = async (listId, postId) => {
    if (!listId) return;
    const response = await fetch(`/api/bookmarks/lists/${listId}/posts/${postId}`, { method: "POST" });
    if (response.ok) await load();
  };

  const deleteList = async (listId) => {
    if (!window.confirm("Delete this reading list? Saved bookmarks will remain.")) return;
    const response = await fetch(`/api/bookmarks/lists/${listId}`, { method: "DELETE" });
    if (response.ok) setLists((items) => items.filter((list) => list._id !== listId));
  };

  const removeFromList = async (listId, postId) => {
    const response = await fetch(`/api/bookmarks/lists/${listId}/posts/${postId}`, { method: "DELETE" });
    if (response.ok) await load();
  };

  const card = "bg-card border border-line rounded-sm p-5";
  if (loading) return <div className="px-6 py-10 text-sm text-muted">Loading your saved stories…</div>;

  return (
    <div className="flex-grow px-6 sm:px-10 py-8">
      <h1 className="font-serif text-3xl font-semibold mb-2">Saved stories</h1>
      <p className="text-sm text-muted mb-8">Keep stories for later and organize them into reading lists.</p>
      {error && <p className="mb-5 text-sm text-accent">{error}</p>}

      <section className="mb-10">
        <h2 className="font-serif text-xl font-semibold mb-4">Bookmarks ({bookmarks.length})</h2>
        {bookmarks.length ? <div className="grid md:grid-cols-2 gap-4">
          {bookmarks.map(({ postId: post, _id }) => post && (
            <article key={_id} className={`${card} flex gap-4`}>
              <Link to={`/post/${post.slug}`} className="shrink-0"><img src={post.image} alt={post.title} className="w-24 h-24 object-cover rounded-sm" /></Link>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-wider text-accent">{formatCategory(post.category)}</p>
                <Link to={`/post/${post.slug}`} className="font-serif font-semibold hover:text-accent line-clamp-2">{post.title}</Link>
                <div className="mt-3 flex flex-wrap gap-2 items-center">
                  <select aria-label="Add to reading list" defaultValue="" onChange={(e) => addToList(e.target.value, post._id)} className="text-xs border border-line bg-paper rounded px-2 py-1">
                    <option value="">Add to list…</option>
                    {lists.map((list) => <option key={list._id} value={list._id}>{list.name}</option>)}
                  </select>
                  <button onClick={() => removeBookmark(post._id)} className="text-xs text-muted hover:text-accent">Remove</button>
                </div>
              </div>
            </article>
          ))}
        </div> : <p className="text-sm text-muted italic border border-dashed border-line p-6">You have not bookmarked any stories yet.</p>}
      </section>

      <section>
        <div className="flex items-end justify-between gap-4 mb-4"><div><h2 className="font-serif text-xl font-semibold">Reading lists ({lists.length})</h2><p className="text-xs text-muted mt-1">Create themed collections of stories.</p></div></div>
        <form onSubmit={createList} className={`${card} mb-5 grid sm:grid-cols-[1fr_1fr_auto] gap-3`}>
          <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="List name" className="bg-paper border border-line rounded px-3 py-2 text-sm" />
          <input maxLength={240} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description (optional)" className="bg-paper border border-line rounded px-3 py-2 text-sm" />
          <button className="bg-ink text-paper rounded-full px-5 py-2 text-sm hover:bg-accent">Create list</button>
        </form>
        {lists.length ? <div className="grid md:grid-cols-2 gap-4">
          {lists.map((list) => <section key={list._id} className={card}>
            <div className="flex items-start justify-between gap-3"><div><h3 className="font-serif text-lg font-semibold">{list.name}</h3><p className="text-xs text-muted mt-1">{list.description || "No description"}</p></div><button onClick={() => deleteList(list._id)} className="text-xs text-muted hover:text-red-600">Delete</button></div>
            <p className="text-[11px] uppercase tracking-wider text-muted mt-4 mb-2">{list.posts?.filter(Boolean).length || 0} stories</p>
            {list.posts?.filter(Boolean).length ? <ul className="divide-y divide-line">{list.posts.filter(Boolean).map((post) => <li key={post._id} className="py-2 flex justify-between gap-3"><Link to={`/post/${post.slug}`} className="text-sm hover:text-accent line-clamp-1">{post.title}</Link><button onClick={() => removeFromList(list._id, post._id)} className="text-xs text-muted hover:text-accent">Remove</button></li>)}</ul> : <p className="text-sm text-muted italic">Add stories from your bookmarks.</p>}
          </section>)}
        </div> : <p className="text-sm text-muted italic">You have not created a reading list yet.</p>}
      </section>
    </div>
  );
}
