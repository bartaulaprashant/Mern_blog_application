export const POST_CATEGORIES = [
  { value: "web-development", label: "Web Development" },
  { value: "programming", label: "Programming" },
  { value: "software-engineering", label: "Software Engineering" },
  { value: "technology", label: "Technology" },
  { value: "tutorials", label: "Tutorials" },
  { value: "opinions-insights", label: "Opinions & Insights" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "react", label: "React" },
  { value: "uncategorized", label: "Uncategorized" },
];

export const formatCategory = (value = "uncategorized") =>
  POST_CATEGORIES.find((category) => category.value === value)?.label ||
  String(value).replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
