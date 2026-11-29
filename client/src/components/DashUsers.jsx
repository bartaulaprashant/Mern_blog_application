import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function DashUsers() {
  const { currentUser } = useSelector((state) => state.user);
  const [users, setUsers] = useState([]);
  const [showMore, setShowMore] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`/api/user/getusers?limit=9`);
        const data = await res.json();
        if (res.ok) {
          setUsers(data.users);
          if (data.users.length <= 9) setShowMore(false);
        }
      } catch (err) {
        console.log(err.message);
      }
    };

    if (currentUser.validUser.isAdmin) fetchUsers();
  }, [currentUser.validUser._id]);

  const handleShowMore = async () => {
    const startIndex = users.length;
    try {
      const res = await fetch(`/api/user/getusers?startIndex=${startIndex}`);
      const data = await res.json();
      if (res.ok) {
        setUsers([...users, ...data.users]);
        if (data.users.length <= 9) setShowMore(false);
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const handleUserDelete = async (userId) => {
    if (!window.confirm("Delete this reader's account?")) return;
    try {
      const res = await fetch(`/api/user/delete/${userId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        console.log(data.message);
      } else {
        setUsers(users.filter((user) => user._id !== userId));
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
      <h1 className="font-serif text-3xl font-semibold mb-6">Readers</h1>

      {currentUser.validUser.isAdmin && users.length > 0 ? (
        <>
          <div className="bg-card border border-line rounded-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper2">
                <tr>
                  <th className={th}>Joined</th>
                  <th className={th}>Reader</th>
                  <th className={th}>Email</th>
                  <th className={th}>Role</th>
                  <th className={th}>Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-paper2 transition-colors">
                    <td className={`${td} text-muted whitespace-nowrap`}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <img
                          src={user.profilePicture}
                          alt={user.username}
                          className="h-9 w-9 rounded-full object-cover ring-1 ring-line"
                        />
                        <span className="font-medium">{user.username}</span>
                      </div>
                    </td>
                    <td className={`${td} text-muted`}>{user.email}</td>
                    <td className={td}>
                      {user.isAdmin ? (
                        <span className="text-[10px] uppercase tracking-wider bg-ink text-paper px-2 py-0.5 rounded-full">
                          admin
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase tracking-wider border border-line text-muted px-2 py-0.5 rounded-full">
                          member
                        </span>
                      )}
                    </td>
                    <td className={td}>
                      <button
                        onClick={() => handleUserDelete(user._id)}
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
          <p className="font-serif text-2xl italic text-muted">No readers yet.</p>
        </div>
      )}
    </div>
  );
}
