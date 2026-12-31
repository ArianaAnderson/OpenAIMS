/* Talks to the study storage, a private Google Sheet (storage/Code.gs).
   When STORAGE_URL in config.js is empty, `connected` is false and nothing in
   this file sends anything. */
import { STORAGE_URL } from "./config.js";

export const connected = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(STORAGE_URL);

// Send one request. The answer is the storage's reply, or an Error that says
// in plain words what went wrong.
export async function ask(action, details) {
  if (!connected) throw new Error("Study storage is not set up.");
  let reply;
  try {
    // Plain text keeps the browser from asking Google for permission first,
    // which Apps Script cannot answer.
    const response = await fetch(STORAGE_URL, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...details }),
    });
    reply = await response.json();
  } catch {
    throw new Error("The study storage could not be reached. Check the internet connection.");
  }
  if (!reply.ok) throw new Error(reply.error || "The study storage refused the request.");
  return reply;
}

// The results key is stored only as a fingerprint (SHA-256), so the Sheet
// never holds the key itself.
export async function fingerprint(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
