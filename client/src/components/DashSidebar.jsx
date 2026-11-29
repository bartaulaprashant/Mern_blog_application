import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { signoutSuccess } from "../redux/user/userSlice";

export default function DashSidebar() {
  const { currentUser } = useSelector((state) => state.user);
  const location = useLocation();
  const [tab, setTab] = useState("dash");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const tabFromUrl = urlParams.get("tab");
    setTab(tabFromUrl || (currentUser?.validUser?.isAdmin ? "dash" : "saved"));
  }, [location.search, currentUser?.validUser?.isAdmin]);

  const handleSignOut = async () => {
    try {
      const res = await fetch(`/api/user/signout`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        console.log(data.message);
      } else {
        dispatch(signoutSuccess());
        navigate("/sign-in");
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const itemCls = (active) =>
    `w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors text-left ${
      active
        ? "bg-ink text-paper"
        : "text-muted hover:bg-paper2 hover:text-ink"
    }`;

  return (
    <div className="flex flex-col gap-1 px-4 py-6 bg-paper2 border-r border-line h-full min-h-screen">
      <p className="px-4 pb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
        Newsroom
      </p>

      {currentUser.validUser.isAdmin && (
        <Link to="/dashboard?tab=dash">
          <button className={itemCls(tab === "dash")}>
            <i className="fa-solid fa-gauge w-4 text-center"></i> Overview
          </button>
        </Link>
      )}
      <Link to="/dashboard?tab=profile">
        <button className={itemCls(tab === "profile")}>
          <i className="fa-solid fa-user w-4 text-center"></i> Profile
          <span className="ml-auto text-[10px] uppercase tracking-wider bg-accent text-paper px-2 py-0.5 rounded-full">
            {currentUser.validUser.isAdmin ? "admin" : "member"}
          </span>
        </button>
      </Link>
      {currentUser.validUser.isAdmin && (
        <Link to="/dashboard?tab=posts">
          <button className={itemCls(tab === "posts")}>
            <i className="fa-solid fa-newspaper w-4 text-center"></i> Posts
          </button>
        </Link>
      )}
      <Link to="/dashboard?tab=saved">
        <button className={itemCls(tab === "saved")}>
          <i className="fa-solid fa-bookmark w-4 text-center"></i> Saved stories
        </button>
      </Link>
      {currentUser.validUser.isAdmin && (
        <Link to="/dashboard?tab=analytics">
          <button className={itemCls(tab === "analytics")}>
            <i className="fa-solid fa-chart-line w-4 text-center"></i> Analytics
          </button>
        </Link>
      )}
      {currentUser.validUser.isAdmin && (
        <Link to="/dashboard?tab=users">
          <button className={itemCls(tab === "users")}>
            <i className="fa-solid fa-users w-4 text-center"></i> Readers
          </button>
        </Link>
      )}

      <div className="mt-auto pt-6">
        <button
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium text-accent hover:bg-paper2 transition-colors text-left"
          onClick={handleSignOut}
        >
          <i className="fa-solid fa-right-from-bracket w-4 text-center"></i> Sign out
        </button>
      </div>
    </div>
  );
}
