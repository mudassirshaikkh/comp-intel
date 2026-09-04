export type SearchParamsLike = Record<string, string | undefined>;

// Builds a /tasks?… href from the current search params with a patch applied.
// Keys set to undefined are removed; "page" is always reset unless explicitly patched.
export function buildTasksHref(current: SearchParamsLike, patch: SearchParamsLike): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  if (!("page" in patch)) params.delete("page");
  const qs = params.toString();
  return qs ? `/tasks?${qs}` : "/tasks";
}
