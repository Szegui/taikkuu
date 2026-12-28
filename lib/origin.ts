import { headers } from "next/headers";

/** The address this site is being visited at, such as https://taikkuu.com */
export async function siteOrigin() {
  const h = await headers();
  const host = h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
