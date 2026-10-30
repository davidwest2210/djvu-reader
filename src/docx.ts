// Word (DOCX) viewer built on mammoth: shows the document's content as clean HTML,
// not the exact Word page layout.

import type { Viewer } from "./viewers";

export const docxViewer: Viewer = async (container, data) => {
  const [{ default: mammoth }, { default: DOMPurify }] = await Promise.all([
    import("mammoth/mammoth.browser.js"),
    import("dompurify"),
  ]);
  const result = await mammoth.convertToHtml({ arrayBuffer: data });

  const page = document.createElement("article");
  page.className = "doc-page doc-rich";
  page.innerHTML = DOMPurify.sanitize(result.value);
  container.appendChild(page);
};
