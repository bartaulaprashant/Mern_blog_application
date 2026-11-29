import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/post/analytics")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load analytics.");
        setData(result);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="px-6 sm:px-10 py-8 text-sm text-accent">{error}</div>;
  if (!data) return <div className="px-6 sm:px-10 py-8 text-sm text-muted">Loading analytics…</div>;
  const overview = data.overview;
  const stat = "bg-card border border-line rounded-sm p-5";
  return <div className="px-6 sm:px-10 py-8">
    <h1 className="font-serif text-3xl font-semibold mb-2">Blog analytics</h1>
    <p className="text-sm text-muted mb-8">Publishing performance and readership overview.</p>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[["Total views", overview.totalViews], ["Published", overview.publishedPosts], ["Drafts", overview.draftPosts], ["Scheduled", overview.scheduledPosts]].map(([label, value]) => <div key={label} className={stat}><p className="text-[11px] uppercase tracking-wider text-muted">{label}</p><p className="font-serif text-3xl font-semibold mt-2">{value || 0}</p></div>)}
    </div>
    <div className="grid lg:grid-cols-2 gap-6 mt-8">
      <section className={`${stat}`}><h2 className="font-serif text-xl font-semibold mb-4">Top stories</h2>
        {data.topPosts.length ? <ol className="space-y-4">{data.topPosts.map((post, index) => <li key={post._id} className="flex items-center gap-3"><span className="text-muted text-sm w-5">{index + 1}.</span><div className="min-w-0 flex-1"><Link to={`/post/${post.slug}`} className="text-sm font-medium hover:text-accent line-clamp-1">{post.title}</Link><p className="text-xs text-muted">{post.category}</p></div><strong className="text-sm tabular-nums">{post.viewCount || 0} views</strong></li>)}</ol> : <p className="text-sm text-muted">No published stories yet.</p>}
      </section>
      <section className={stat}><h2 className="font-serif text-xl font-semibold mb-4">Category performance</h2>
        {data.categories.length ? <ul className="space-y-4">{data.categories.map((category) => <li key={category._id}><div className="flex justify-between text-sm"><span className="capitalize">{category._id?.replace(/-/g, " ")}</span><span className="text-muted">{category.posts} posts · {category.views} views</span></div><div className="h-1.5 bg-paper2 rounded-full mt-2 overflow-hidden"><div className="h-full bg-accent" style={{ width: `${overview.totalViews ? Math.min(100, category.views / overview.totalViews * 100) : 0}%` }} /></div></li>)}</ul> : <p className="text-sm text-muted">No category data yet.</p>}
      </section>
    </div>
    <section className={`${stat} mt-6`}><h2 className="font-serif text-xl font-semibold mb-2">Views over the last 30 days</h2><p className="text-xs text-muted mb-4">Daily unique browser-session views per article (one count per browser session, per article, per day).</p>
      {data.viewsLast30Days.length ? <div className="flex items-end gap-1 h-36">{data.viewsLast30Days.map((day) => { const max = Math.max(...data.viewsLast30Days.map((item) => item.views), 1); return <div key={day._id} title={`${day._id}: ${day.views} views`} className="flex-1 bg-accent/80 rounded-t-sm min-w-[3px]" style={{ height: `${Math.max(3, day.views / max * 100)}%` }} />; })}</div> : <p className="text-sm text-muted">No view activity recorded yet.</p>}
    </section>
  </div>;
}
