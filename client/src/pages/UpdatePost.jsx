import { useState, useRef, useEffect } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { POST_CATEGORIES } from "../constants/postCategories";
import { MAX_POST_IMAGE_SIZE, ALLOWED_POST_IMAGE_TYPES, POST_IMAGE_ACCEPT } from "../constants/postConfig";

const inputCls =
  "w-full bg-card border border-line rounded-md px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";

export default function UpdatePost() {
  const inputRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUploadError, setImageUploadError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
    image: "",
    status: "published",
    scheduledAt: "",
  });
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const { postId } = useParams();

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return undefined;
    }
    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  useEffect(() => {
    setErrorMessage("");
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/post/admin?postId=${postId}`);
        const data = await res.json();
        if (!res.ok) {
          setErrorMessage(data.message);
        } else {
          if (!data.posts?.[0]) setErrorMessage("Story not found.");
          else setFormData({ ...data.posts[0], status: data.posts[0].status || "published", scheduledAt: data.posts[0].scheduledAt ? new Date(new Date(data.posts[0].scheduledAt).getTime() - new Date(data.posts[0].scheduledAt).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "" });
        }
      } catch {
        setErrorMessage("Unable to load this story.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  const handleEditorChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageUploadError("");
    setErrorMessage("");

    if (file && !ALLOWED_POST_IMAGE_TYPES.includes(file.type)) {
      setImageFile(null);
      event.target.value = "";
      setImageUploadError("Please choose a valid image file.");
      return;
    }

    if (file && file.size > MAX_POST_IMAGE_SIZE) {
      setImageFile(null);
      event.target.value = "";
      setImageUploadError("Image size must be less than 2MB.");
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setImageUploadError("");

    if (!formData.title?.trim() || !formData.content?.replace(/<[^>]*>/g, "").trim()) {
      setErrorMessage("Please provide both a title and story content.");
      return;
    }

    const submissionData = new FormData();
    submissionData.append("title", formData.title.trim());
    submissionData.append("content", formData.content);
    submissionData.append("category", formData.category || "uncategorized");
    submissionData.append("status", formData.status || "published");
    if (formData.status === "scheduled") submissionData.append("scheduledAt", new Date(formData.scheduledAt).toISOString());
    if (imageFile) submissionData.append("image", imageFile);

    try {
      setIsSubmitting(true);
      const res = await fetch(
        `/api/post/updatepost/${formData._id}/${currentUser.validUser._id}`,
        { method: "PUT", body: submissionData },
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.message || "Unable to update story.");
        return;
      }
      navigate(formData.status === "published" ? `/post/${data.post.slug}` : "/dashboard?tab=posts");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen max-w-[780px] mx-auto px-4 sm:px-6 py-10 animate-fade-up">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent mb-3">
        Newsroom
      </p>
      <h1 className="font-serif text-4xl font-semibold mb-8">Edit story</h1>

      {isLoading ? <p className="text-sm text-muted">Loading story…</p> : !formData._id ? (
        <p className="text-sm text-accent">{errorMessage || "Story not found."}</p>
      ) : (
      <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
            Title
          </label>
          <input
            type="text"
            required
            placeholder="A headline worth clicking…"
            className={`${inputCls} font-serif text-xl`}
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
            Category
          </label>
          <select
            name="category"
            className={inputCls}
            value={formData.category}
            onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
          >
            {POST_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>{category.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">Publishing</label>
            <select value={formData.status || "published"} className={inputCls} onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}>
              <option value="published">Publish now</option>
              <option value="draft">Save as draft</option>
              <option value="scheduled">Schedule for later</option>
            </select>
          </div>
          {formData.status === "scheduled" && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">Publish date & time</label>
              <input type="datetime-local" required min={new Date(Date.now() + 60_000 - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)} value={formData.scheduledAt || ""} className={inputCls} onChange={(e) => setFormData((prev) => ({ ...prev, scheduledAt: e.target.value }))} />
            </div>
          )}
        </div>

        {/* cover image */}
        <div className="border border-dashed border-line rounded-sm p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-4">
            Cover image
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <label className="cursor-pointer bg-card border border-line rounded-md px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors">
              Choose file
              <input type="file" accept={POST_IMAGE_ACCEPT} ref={inputRef} onChange={handleImageChange} className="hidden" />
            </label>
            <span className="text-xs text-muted">
              {imageFile ? `${imageFile.name} selected` : "Optional · maximum 2MB"}
            </span>
          </div>
          {imageUploadError && (
            <p className="mt-3 text-sm text-accent">{imageUploadError}</p>
          )}
          {(imageFile || formData.image) && (
            <img
              src={imagePreview || formData.image}
              alt="cover preview"
              className="mt-5 w-full max-h-64 object-cover rounded-sm border border-line"
            />
          )}
        </div>

        {/* body */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
            Story
          </label>
          <Editor
            apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
            init={{
              plugins:
                "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
              toolbar:
                "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat",
              content_style: "body { font-family: Inter, sans-serif; font-size: 15px; }",
            }}
            value={formData.content}
            onEditorChange={handleEditorChange}
            required
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-ink text-paper px-8 py-2.5 rounded-full text-sm font-medium hover:bg-accent transition-colors"
          >
            {isSubmitting ? "Saving…" : formData.status === "draft" ? "Save draft" : formData.status === "scheduled" ? "Schedule story" : "Save changes"}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-sm text-muted hover:text-ink transition-colors"
          >
            Cancel
          </button>
        </div>

        {errorMessage && (
          <p className="text-accent border border-accent px-4 py-3 rounded-md text-sm">
            {errorMessage}
          </p>
        )}
      </form>
      )}
    </div>
  );
}
