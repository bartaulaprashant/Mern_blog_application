import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const statCard =
  "flex flex-col bg-card border border-line rounded-sm p-6 hover:shadow-[0_8px_30px_rgba(0,0,0,0.07)] transition-shadow";

export default function DashboardComponent() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);
  const [oneMonthAgoUsers, setOneMonthAgoUsers] = useState(0);
  const [lastMonthsPosts, setLastMonthsPosts] = useState(0);
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`/api/user/getusers?limit=5`);
        const data = await res.json();
        if (res.ok) {
          setUsers(data.users);
          setTotalUsers(data.totalUsers);
          setOneMonthAgoUsers(data.oneMonthAgoUsers);
        }
      } catch (error) {
        console.log(error.message);
      }
    };
    const fetchPosts = async () => {
      try {
        const res = await fetch(`/api/post/getposts?limit=5`);
        const data = await res.json();
        if (res.ok) {
          setPosts(data.posts);
          setTotalPosts(data.totalPosts);
          setLastMonthsPosts(data.lastMonthPost);
        }
      } catch (error) {
        console.log(error.message);
      }
    };

    if (currentUser.validUser.isAdmin) {
      fetchUsers();
      fetchPosts();
    }
  }, [currentUser]);

  return (
    <div className="flex-grow px-6 sm:px-10 py-8 overflow-y-auto">
      <h1 className="font-serif text-3xl font-semibold mb-8">Overview</h1>

      {/* stat cards */}
      <div className="grid sm:grid-cols-2 gap-5 max-w-3xl">
        <div className={statCard}>
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
              Total readers
            </p>
            <i className="fa-solid fa-users text-muted"></i>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold">{totalUsers}</p>
          <p className="mt-2 text-xs text-muted">
            <span className="text-accent font-semibold">+{oneMonthAgoUsers}</span> joined this month
          </p>
        </div>
        <div className={statCard}>
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
              Published stories
            </p>
            <i className="fa-solid fa-newspaper text-muted"></i>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold">{totalPosts}</p>
          <p className="mt-2 text-xs text-muted">
            <span className="text-accent font-semibold">+{lastMonthsPosts}</span> this month
          </p>
        </div>
      </div>

      {/* recent activity */}
      <div className="grid lg:grid-cols-2 gap-6 mt-10">
        <section className="bg-card border border-line rounded-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-semibold">Recent readers</h2>
            <Link
              to="/dashboard?tab=users"
              className="text-[12px] font-semibold uppercase tracking-[0.1em] text-accent hover:underline"
            >
              See all
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {users.map((user) => (
              <li key={user._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <img
                  src={user.profilePicture}
                  alt={user.username}
                  className="w-10 h-10 rounded-full object-cover ring-1 ring-line"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{user.username}</p>
                  <p className="text-xs text-muted truncate">{user.email}</p>
                </div>
                {user.isAdmin && (
                  <span className="ml-auto text-[10px] uppercase tracking-wider bg-ink text-paper px-2 py-0.5 rounded-full">
                    admin
                  </span>
                )}
              </li>
            ))}
            {users.length === 0 && (
              <li className="py-6 text-sm text-muted italic">No readers yet.</li>
            )}
          </ul>
        </section>

        <section className="bg-card border border-line rounded-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-semibold">Latest stories</h2>
            <Link
              to="/dashboard?tab=posts"
              className="text-[12px] font-semibold uppercase tracking-[0.1em] text-accent hover:underline"
            >
              See all
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {posts.map((post) => (
              <li key={post._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-14 h-10 object-cover rounded-sm ring-1 ring-line"
                />
                <div className="min-w-0">
                  <Link
                    to={`/post/${post.slug}`}
                    className="text-sm font-medium truncate block hover:text-accent transition-colors"
                  >
                    {post.title}
                  </Link>
                  <p className="text-xs text-muted capitalize">{post.category}</p>
                </div>
              </li>
            ))}
            {posts.length === 0 && (
              <li className="py-6 text-sm text-muted italic">No stories yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
