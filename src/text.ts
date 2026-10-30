// Plain text (TXT) and Markdown (MD) viewer.

import type { Viewer } from "./viewers";

// UTF-8 first; old Russian .txt files are often Windows-1251, so fall back to it.
function decodeText(data: ArrayBuffer): string {
  const bytes = new Uint8Array(data);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1251").decode(bytes);
  }
}

export const textViewer: Viewer = async (container, data, fileName) => {
  const text = decodeText(data);
  const page = document.createElement("article");
  page.className = "doc-page";

  if (/\.(md|markdown)$/i.test(fileName)) {
    const [{ marked }, { default: DOMPurify }] = await Promise.all([import("marked"), import("dompurify")]);
    page.classList.add("doc-rich");
    page.innerHTML = DOMPurify.sanitize(marked.parse(text, { async: false }));
  } else {
    const pre = document.createElement("pre");
    pre.className = "doc-plain";
    pre.textContent = text;
    page.appendChild(pre);
  }

  container.appendChild(page);
};
