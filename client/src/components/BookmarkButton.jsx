import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function BookmarkButton({ postId, compact = false }) {
  const { currentUser } = useSelector((state) => state.user);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setSaved(false);
    if (!currentUser?.validUser || !postId) {
      return () => { active = false; };
    }
    fetch(`/api/bookmarks/status/${postId}`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data) setSaved(data.isBookmarked); })
      .catch(() => {});
    return () => { active = false; };
  }, [currentUser, postId]);

  const toggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!currentUser?.validUser) return navigate("/sign-in");
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/bookmarks/${postId}`, { method: saved ? "DELETE" : "POST" });
      if (response.ok) setSaved(!saved);
    } catch (error) {
      console.error("Bookmark update failed:", error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove bookmark" : "Save story"}
      title={saved ? "Remove bookmark" : "Save for later"}
      className={`${compact ? "p-2" : "inline-flex items-center gap-2 px-4 py-2"} border border-line rounded-full text-sm transition-colors ${saved ? "text-accent border-accent" : "text-muted hover:text-accent hover:border-accent"} disabled:opacity-50`}
    >
      <i className={`${saved ? "fa-solid" : "fa-regular"} fa-bookmark`} />
      {!compact && (saved ? "Saved" : "Save story")}
    </button>
  );
}
