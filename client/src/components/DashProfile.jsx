import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
  updateStart,
  updateSuccess,
  updateFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signoutSuccess
} from "../redux/user/userSlice";

const inputCls =
  "w-full bg-card border border-line rounded-md px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";

export default function DashProfile() {
  const { currentUser } = useSelector((state) => state.user);
  const [formData, setFormData] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleFormChange = (e) => {
    setErrorMessage("");
    setSuccessMessage("");
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(formData).length === 0) return;

    try {
      dispatch(updateStart());
      const res = await fetch(`/api/user/update/${currentUser.validUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        dispatch(updateFailure(data.message));
        setErrorMessage(data.message);
      } else {
        dispatch(updateSuccess(data));
        setSuccessMessage("Profile updated successfully");
      }
    } catch (err) {
      dispatch(updateFailure(err.message));
      setErrorMessage(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    setModalOpen(false);
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser.validUser._id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        dispatch(deleteUserFailure(data.message));
        setErrorMessage(data.message);
      } else {
        dispatch(deleteUserSuccess(data));
        navigate("/sign-in");
      }
    } catch (err) {
      setErrorMessage(err.message);
      dispatch(deleteUserFailure(err.message));
    }
  };

  const handleSignOut = async () => {
    try {
      const res = await fetch(`/api/user/signout`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        console.log(data.message);
      } else {
        dispatch(signoutSuccess());
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <>
      <div className="flex-grow px-6 sm:px-10 py-10">
        <div className="max-w-md mx-auto">
          <h1 className="font-serif text-3xl font-semibold mb-2">Profile</h1>
          <p className="text-sm text-muted mb-8">
            @{currentUser.validUser.username} · {currentUser.validUser.email}
          </p>

          <div className="flex justify-center mb-8">
            <div className="relative h-28 w-28 rounded-full overflow-hidden ring-2 ring-line">
              <img
                src={currentUser.validUser.profilePicture}
                alt="profile"
                className="object-cover h-full w-full"
              />
            </div>
          </div>

          <form className="flex flex-col gap-4 bg-card border border-line rounded-sm p-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
                Username
              </label>
              <input
                type="text"
                id="username"
                className={inputCls}
                defaultValue={currentUser.validUser.username}
                onChange={handleFormChange}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                className={`${inputCls} opacity-60 cursor-not-allowed`}
                defaultValue={currentUser.validUser.email}
                readOnly
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
                New password <span className="normal-case font-normal">(leave blank to keep)</span>
              </label>
              <input
                type="password"
                id="password"
                className={inputCls}
                placeholder="At least 8 characters"
                minLength={8}
                maxLength={128}
                onChange={handleFormChange}
              />
            </div>

            <button
              type="submit"
              className="mt-2 bg-ink text-paper px-4 py-2.5 rounded-md text-sm font-medium hover:bg-accent transition-colors"
            >
              Save changes
            </button>

            {currentUser.validUser.isAdmin && (
              <Link
                to="/create-post"
                className="mt-1 border border-line text-center px-4 py-2.5 rounded-md text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
              >
                Write a new story
              </Link>
            )}
          </form>

          {errorMessage && (
            <div className="mt-4 text-accent border border-accent px-4 py-3 rounded-md text-sm">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="mt-4 text-green-700 border border-green-600 px-4 py-3 rounded-md text-sm">
              {successMessage}
            </div>
          )}

          <div className="mt-8 flex justify-between text-sm font-medium">
            <button onClick={() => setModalOpen(true)} className="text-red-600 hover:underline">
              Delete account
            </button>
            <button onClick={handleSignOut} className="text-muted hover:text-accent transition-colors">
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* delete confirmation modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/60 flex justify-center items-center px-4">
          <div className="bg-card border border-line px-8 py-8 rounded-sm max-w-[380px] w-full text-center animate-fade-up">
            <div className="text-4xl text-muted">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h2 className="mt-5 font-serif text-xl font-semibold">
              Delete your account?
            </h2>
            <p className="mt-2 text-sm text-muted">
              This permanently removes your profile and cannot be undone.
            </p>
            <div className="flex justify-center gap-3 mt-7">
              <button
                className="bg-red-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                onClick={handleDeleteAccount}
              >
                Yes, delete
              </button>
              <button
                className="border border-line px-5 py-2 rounded-md text-sm font-medium hover:border-ink transition-colors"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
