/* Small helpers used by every page. */

// Make an element: el("p", { class: "note" }, "text", anotherElement)
// Text is always added as text, so nothing typed by a person can become code.
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (name in node && typeof value !== "string") node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

// Wording from a questionnaire file. Only these tags are kept, with no
// attributes, whatever the file contains.
const ALLOWED = new Set(["STRONG", "U", "BR", "UL", "OL", "LI"]);
export function rich(text) {
  const source = new DOMParser().parseFromString(`<body>${text || ""}</body>`, "text/html").body;
  const copy = (from, to) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) to.append(node.data);
      else if (node.nodeType === Node.ELEMENT_NODE && ALLOWED.has(node.tagName)) {
        const made = document.createElement(node.tagName);
        copy(node, made);
        to.append(made);
      }
    }
    return to;
  };
  return copy(source, document.createDocumentFragment());
}

export async function load(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

export function download(name, text) {
  const link = el("a", { href: URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })), download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// Text for a file name: letters, numbers, and dashes only.
export const fileName = (text) => String(text || "").normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "survey";

export const count = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
