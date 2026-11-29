import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OAuth from "../components/OAuth";

const inputCls =
  "w-full bg-card border border-line rounded-md px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";

export default function SignUp() {
  const [formData, setFormData] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setErrorMessage("");
    setFormData({ ...formData, [e.target.name]: e.target.name === "password" ? e.target.value : e.target.value.trim() });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.username || !formData.email || !formData.password) {
      return setErrorMessage("All fields are required");
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        navigate("/sign-in");
      } else if (data.success === false) {
        setErrorMessage(data.message);
      }
    } catch (err) {
      setErrorMessage(err.message);
      setLoading(false);
    }
  };

  const field = (id, label, type, placeholder) => (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2"
      >
        {label}
      </label>
      <input
        type={type}
        name={id}
        id={id}
        className={inputCls}
        placeholder={placeholder}
        required
        minLength={id === "username" ? 7 : id === "password" ? 8 : undefined}
        maxLength={id === "username" ? 20 : id === "password" ? 128 : 254}
        onChange={handleChange}
      />
    </div>
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 animate-fade-up">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent mb-3">
            Join the journal
          </p>
          <h1 className="font-serif text-4xl font-semibold">Create account</h1>
          <p className="mt-2 text-sm text-muted">
            Comment, save your reading, and join the conversation.
          </p>
        </div>

        <div className="bg-card border border-line rounded-sm p-8">
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {field("username", "Username", "text", "yourname")}
            {field("email", "Email", "email", "you@example.com")}
            {field("password", "Password", "password", "••••••••")}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 bg-ink text-paper rounded-md px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Sign up"}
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
          Already a member?{" "}
          <Link to="/sign-in" className="text-accent font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
