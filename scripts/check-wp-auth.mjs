import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^['"]|['"]$/g, "")];
    })
);

const base = (env.NEXT_PUBLIC_WP_URL || "").replace(/\/+$/, "");
const user = env.WP_ADMIN_USER || "admin";
const pass = env.WP_ADMIN_APP_PASSWORD || "";

console.log("Base URL:", base || "(missing)");
console.log("WP_ADMIN_USER:", env.WP_ADMIN_USER ? user : "(not set, the code falls back to 'admin')");
console.log("App password set:", Boolean(pass), "| length:", pass.length, "(WordPress shows 29 with spaces, 24 without)");

const index = await fetch(`${base}/wp-json/`, { redirect: "manual" });
console.log("\nGET /wp-json/ ->", index.status, index.headers.get("location") ?? "");
if (index.ok) {
  const j = await index.json();
  console.log("Application Passwords enabled:", Boolean(j.authentication?.["application-passwords"]));
}

const me = await fetch(`${base}/wp-json/wp/v2/users/me?context=edit`, {
  redirect: "manual",
  headers: { Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64") },
});
console.log("GET users/me ->", me.status, me.headers.get("location") ?? "");
const body = await me.json().catch(() => null);
if (me.ok) console.log("Logged in as:", body.slug, "| roles:", body.roles);
else console.log("Error code:", body?.code);