import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";

const COOKIE_NAME = "ci_client";

// Anonymous, cookie-scoped id used to key like/save/subscribe toggles without
// requiring an account — same "no auth" v1 scope cut as the rest of the app.
export async function getOrCreateClientId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(COOKIE_NAME)?.value;
  if (existing) return existing;

  const id = randomBytes(16).toString("hex");
  store.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return id;
}

export async function getClientId(): Promise<string | null> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}
