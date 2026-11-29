import moment from "moment";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Comment({ comment, onLike, onEdit, onDelete }) {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedComment, setEditedComment] = useState(comment.content);
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch(`/api/user/${comment.userId}`);
        const data = await res.json();
        if (res.ok) setUser(data.users);
      } catch (error) {
        console.log(error.message);
      }
    };
    getUser();
  }, [comment]);

  const handleSave = async () => {
    try {
      const res = await fetch(`/api/comment/editComment/${comment._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editedComment }),
      });

      const data = await res.json();
      if (res.ok) {
        setIsEditing(false);
        onEdit(comment, data.editedComment?.content || editedComment.trim());
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const liked =
    currentUser && comment.liked.includes(currentUser.validUser._id);
  const canModerate =
    currentUser?.validUser &&
    (currentUser.validUser._id === comment.userId || currentUser.validUser.isAdmin);

  return (
    <div className="flex gap-4 py-5 border-b border-line last:border-b-0">
      <img
        src={user?.profilePicture}
        alt={user?.username}
        className="h-10 w-10 rounded-full object-cover ring-1 ring-line shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="font-serif font-semibold">
            {user ? `@${user.username}` : "@reader"}
          </span>
          <span className="text-xs text-muted">
            {moment(comment.createdAt).fromNow()}
          </span>
        </div>

        {isEditing ? (
          <div className="mt-2">
            <textarea
              className="w-full p-3 text-sm bg-card border border-line rounded-md focus:border-accent outline-none resize-y min-h-[80px]"
              value={editedComment}
              onChange={(e) => setEditedComment(e.target.value)}
            ></textarea>
            <div className="flex justify-end gap-3 mt-2">
              <button
                type="button"
                className="text-sm font-medium text-muted hover:text-ink transition-colors px-3 py-1.5"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="text-sm font-medium bg-ink text-paper px-4 py-1.5 rounded-md hover:bg-accent transition-colors"
                onClick={handleSave}
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-1.5 text-[15px] leading-relaxed opacity-90 whitespace-pre-wrap">
              {comment.content}
            </p>

            <div className="mt-3 flex items-center gap-6">
              <button
                type="button"
                className={`flex items-center gap-1.5 text-sm transition-colors ${
                  liked ? "text-accent" : "text-muted hover:text-accent"
                }`}
                onClick={() => onLike(comment._id)}
              >
                <i className={`fa-${liked ? "solid" : "regular"} fa-heart`}></i>
                {comment.numberOfLikes > 0 && (
                  <span>{comment.numberOfLikes}</span>
                )}
              </button>

              {canModerate && (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setEditedComment(comment.content);
                    }}
                    type="button"
                    className="text-sm text-muted hover:text-ink transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(comment._id)}
                    type="button"
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
