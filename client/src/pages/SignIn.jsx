import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInStart, signInSuccess, signInFailure } from "../redux/user/userSlice";
import { useDispatch, useSelector } from "react-redux";
import OAuth from "../components/OAuth";

const inputCls =
  "w-full bg-card border border-line rounded-md px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";

export default function SignIn() {
  const [formData, setFormData] = useState({});
  const { loading, error: errorMessage } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.name === "password" ? e.target.value : e.target.value.trim() });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return dispatch(signInFailure("All fields are required"));
    }

    try {
      dispatch(signInStart());
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        dispatch(signInSuccess(data));
        navigate("/");
      } else {
        dispatch(signInFailure(data.message));
      }
    } catch (err) {
      dispatch(signInFailure(err.message));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 animate-fade-up">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent mb-3">
            Members only
          </p>
          <h1 className="font-serif text-4xl font-semibold">Welcome back</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to continue reading and writing.
          </p>
        </div>

        <div className="bg-card border border-line rounded-sm p-8">
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                className={inputCls}
                placeholder="you@example.com"
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                className={inputCls}
                placeholder="••••••••"
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 bg-ink text-paper rounded-md px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>

            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.15em] text-muted">
              <span className="flex-1 h-px bg-line" />
              or
              <span className="flex-1 h-px bg-line" />
            </div>

            <OAuth />

            {errorMessage && (
              <p className="text-accent text-sm text-center font-medium">{errorMessage}</p>
            )}
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New here?{" "}
          <Link to="/sign-up" className="text-accent font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
