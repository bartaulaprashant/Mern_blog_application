
import { useEffect, useState } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useNavigate } from "react-router-dom";
import { POST_CATEGORIES } from "../constants/postCategories";
import { MAX_POST_IMAGE_SIZE, ALLOWED_POST_IMAGE_TYPES, POST_IMAGE_ACCEPT } from "../constants/postConfig";

const inputCls =
  "w-full bg-card border border-line rounded-md px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted";

export default function CreatePost() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUploadError, setImageUploadError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "web-development",
    content: "",
    status: "published",
    scheduledAt: "",
  });

  const navigate = useNavigate();

  // Generate and clean up local image preview URL
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    setImageUploadError("");
    setErrorMessage("");

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_POST_IMAGE_TYPES.includes(file.type)) {
      setImageFile(null);
      setImageUploadError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_POST_IMAGE_SIZE) {
      setImageFile(null);
      setImageUploadError("Image size must be less than 2MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
  };

  const handleEditorChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setImageUploadError("");

    if (!formData.title.trim() || !formData.content.replace(/<[^>]*>/g, "").trim()) {
      setErrorMessage("Please provide both a title and story content.");
      return;
    }

    const submissionData = new FormData();

    submissionData.append("title", formData.title.trim());
    submissionData.append("category", formData.category);
    submissionData.append("content", formData.content);
    submissionData.append("status", formData.status);
    if (formData.status === "scheduled") submissionData.append("scheduledAt", new Date(formData.scheduledAt).toISOString());

    if (imageFile) {
      submissionData.append("image", imageFile);
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/post/create", {
        method: "POST",
        body: submissionData,
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || "Unable to publish story.");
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

      <h1 className="font-serif text-4xl font-semibold mb-8">
        Draft a story
      </h1>

      <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
        {/* Title */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
            Title
          </label>

          <input
            type="text"
            required
            value={formData.title}
            placeholder="A headline worth clicking…"
            className={`${inputCls} font-serif text-xl`}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                title: e.target.value,
              }))
            }
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">
            Category
          </label>

          <select
            name="category"
            value={formData.category}
            className={inputCls}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                category: e.target.value,
              }))
            }
          >
            {POST_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        {/* Publishing status */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">Publishing</label>
            <select
              value={formData.status}
              className={inputCls}
              onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="published">Publish now</option>
              <option value="draft">Save as draft</option>
              <option value="scheduled">Schedule for later</option>
            </select>
          </div>
          {formData.status === "scheduled" && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-2">Publish date & time</label>
              <input
                type="datetime-local"
                required
                min={new Date(Date.now() + 60_000 - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)}
                value={formData.scheduledAt}
                className={inputCls}
                onChange={(e) => setFormData((prev) => ({ ...prev, scheduledAt: e.target.value }))}
              />
            </div>
          )}
        </div>

        {/* Cover image */}
        <div className="border border-dashed border-line rounded-sm p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted mb-4">
            Cover image
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <label className="cursor-pointer bg-card border border-line rounded-md px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors">
              Choose image

              <input
                type="file"
                accept={POST_IMAGE_ACCEPT}
                className="hidden"
                onChange={handleImageChange}
              />
            </label>

            {imageFile && (
              <span className="text-xs text-green-700 flex items-center gap-1.5">
                <i className="fa-solid fa-circle-check" />
                Image selected
              </span>
            )}
          </div>

          {imageFile && (
            <p className="mt-3 text-xs text-muted">
              {imageFile.name} · {(imageFile.size / 1024).toFixed(1)} KB
            </p>
          )}

          {imageUploadError && (
            <p className="mt-3 text-sm text-accent">
              {imageUploadError}
            </p>
          )}

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Selected cover preview"
              className="mt-5 w-full max-h-64 object-cover rounded-sm border border-line"
            />
          )}
        </div>

        {/* Story content */}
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
              content_style:
                "body { font-family: Inter, sans-serif; font-size: 15px; }",
            }}
            value={formData.content}
            onEditorChange={handleEditorChange}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-ink text-paper px-8 py-2.5 rounded-full text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : formData.status === "draft" ? "Save draft" : formData.status === "scheduled" ? "Schedule story" : "Publish story"}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => navigate(-1)}
            className="text-sm text-muted hover:text-ink transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>

        {isSubmitting && (
          <p className="text-sm text-muted">
            Uploading image and publishing your story. Please wait...
          </p>
        )}

        {errorMessage && (
          <p className="text-accent border border-accent px-4 py-3 rounded-md text-sm">
            {errorMessage}
          </p>
        )}
      </form>
    </div>
  );
}
