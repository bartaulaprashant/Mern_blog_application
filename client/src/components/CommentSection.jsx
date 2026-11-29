import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Comment from "./Comment";

export default function CommentSection({ postId }) {
  const { currentUser } = useSelector((state) => state.user);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [comments, setComments] = useState([]);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.length > 200 || comment.length < 1) {
      return setError("Comments must be between 1 and 200 characters");
    }
    try {
      const res = await fetch(`/api/comment/create/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: comment,
          postId,
          userId: currentUser.validUser._id,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setComment("");
        setError("");
        setComments([...comments, data.comment]);
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    const getComments = async () => {
      try {
        const res = await fetch(`/api/comment/getPostComments/${postId}`);
        const data = await res.json();
        if (res.ok) setComments(data.comments || []);
      } catch (err) {
        console.log(err.message);
      }
    };
    getComments();
  }, [postId]);

  const handleLike = async (commentId) => {
    if (!currentUser.validUser) return navigate("/sign-in");
    try {
      const res = await fetch(`/api/comment/likeComment/${commentId}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (res.ok) {
        setComments(
          comments.map((c) =>
            c._id === commentId
              ? {
                  ...c,
                  numberOfLikes: data.comment.numberOfLikes,
                  liked: data.comment.liked,
                }
              : c
          )
        );
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleEdit = async (comment, editedContent) => {
    setComments(
      comments.map((c) =>
        c._id === comment._id ? { ...c, content: editedContent } : c
      )
    );
  };

  const handleDelete = async (commentId) => {
    if (!currentUser.validUser) return navigate("/sign-in");
    try {
      const res = await fetch(`/api/comment/deleteComment/${commentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setComments(comments.filter((c) => c._id !== commentId));
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <section className="max-w-[720px] mx-auto w-full px-4 sm:px-6 pt-10 pb-4">
      <div className="border-t-2 border-ink pt-8">
        <h2 className="font-serif text-3xl font-semibold">
          Responses{" "}
          <span className="text-base font-sans font-normal text-muted align-middle">
            ({comments.length})
          </span>
        </h2>

        {/* signed-in identity */}
        {currentUser ? (
          <div className="mt-4 flex items-center gap-3 text-sm">
            <img
              src={currentUser.validUser.profilePicture}
              alt={currentUser.validUser.username}
              className="h-7 w-7 rounded-full object-cover ring-1 ring-line"
            />
            <span className="text-muted">Commenting as</span>
            <Link
              to="/dashboard?tab=profile"
              className="font-medium text-ink hover:text-accent transition-colors"
            >
              @{currentUser.validUser.username}
            </Link>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            You must be{" "}
            <Link to="/sign-in" className="text-accent font-medium hover:underline">
              signed in
            </Link>{" "}
            to join the conversation.
          </p>
        )}

        {/* composer */}
        {currentUser && (
          <form className="mt-5" onSubmit={handleSubmit}>
            <textarea
              className="w-full resize-y min-h-[100px] max-h-[240px] p-4 text-sm bg-card border border-line rounded-md outline-none focus:border-accent transition-colors placeholder:text-muted"
              placeholder="Share your thoughts… (max 200 characters)"
              maxLength={250}
              onChange={(e) => setComment(e.target.value)}
              value={comment}
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted">{comment.length}/200</span>
              <button
                type="submit"
                className="bg-ink text-paper px-5 py-2 rounded-md text-sm font-medium hover:bg-accent transition-colors"
              >
                Post response
              </button>
            </div>
            {error && <p className="mt-2 text-sm text-accent">{error}</p>}
          </form>
        )}

        {/* comments list */}
        <div className="mt-8">
          {comments.length === 0 ? (
            <p className="py-8 text-center font-serif italic text-muted">
              No responses yet — be the first to weigh in.
            </p>
          ) : (
            comments.map((c) => (
              <Comment
                key={c._id}
                comment={c}
                onLike={handleLike}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
