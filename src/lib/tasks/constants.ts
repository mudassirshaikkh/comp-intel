export const TASK_CATEGORIES = [
  "Coding",
  "Content Creation",
  "Image Creation",
  "Video Creation",
  "Audio",
  "Data Analysis",
  "Research",
  "Productivity",
  "Marketing",
  "Customer Support",
  "Presentation",
  "Website Building",
] as const;

export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export const TASK_SORTS = ["trending", "popular", "new", "free", "top-rated"] as const;
export type TaskSort = (typeof TASK_SORTS)[number];

export const TASK_SORT_LABELS: Record<TaskSort, string> = {
  trending: "Trending",
  popular: "Popular",
  new: "New",
  free: "Free",
  "top-rated": "Top Rated",
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export const PRICING_LABELS: Record<string, string> = {
  FREE: "Free",
  FREEMIUM: "Freemium",
  PAID: "Paid",
};
