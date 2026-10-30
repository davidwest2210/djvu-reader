// PDF viewer built on PDF.js (pdfjs-dist) and its ready-made PDFViewer component.
// The library is loaded only when the first PDF is opened.
// Uses the "legacy" build: the modern one needs a newer WebKit than macOS 15.2 ships.

import type { Viewer } from "./viewers";

type PdfLib = typeof import("pdfjs-dist/legacy/build/pdf.mjs");
type PdfViewerLib = typeof import("pdfjs-dist/legacy/web/pdf_viewer.mjs");

let libraryLoading: Promise<[PdfLib, PdfViewerLib]> | null = null;

function loadLibrary(): Promise<[PdfLib, PdfViewerLib]> {
  libraryLoading ??= (async () => {
    // The viewer module reads the core library from globalThis.pdfjsLib, so load the core first.
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const worker = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const viewerLib = await import("pdfjs-dist/legacy/web/pdf_viewer.mjs");
    await import("pdfjs-dist/legacy/web/pdf_viewer.css");
    return [pdfjs, viewerLib];
  })();
  return libraryLoading;
}

function button(label: string, title: string, onClick: () => void): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.title = title;
  el.addEventListener("click", onClick);
  return el;
}

export const pdfViewer: Viewer = async (container, data, _fileName, toolbar) => {
  const [pdfjs, { EventBus, PDFLinkService, PDFFindController, PDFViewer }] = await loadLibrary();

  // PDFViewer requires an absolutely positioned scroll container.
  const scroller = document.createElement("div");
  scroller.className = "pdf-scroller";
  const pagesEl = document.createElement("div");
  pagesEl.className = "pdfViewer";
  scroller.appendChild(pagesEl);
  container.appendChild(scroller);

  const eventBus = new EventBus();
  const linkService = new PDFLinkService({ eventBus });
  const findController = new PDFFindController({ eventBus, linkService });
  const viewer = new PDFViewer({ container: scroller, viewer: pagesEl, eventBus, linkService, findController });
  linkService.setViewer(viewer);

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(data) });
  const pdf = await loadingTask.promise;
  viewer.setDocument(pdf);
  linkService.setDocument(pdf);

  eventBus.on("pagesinit", () => {
    viewer.currentScaleValue = "page-width";
  });

  // Page number: shows the current page, jumps to a page on Enter.
  const pageInput = document.createElement("input");
  pageInput.className = "pdf-page-input";
  pageInput.inputMode = "numeric";
  pageInput.value = "1";
  pageInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const page = Number(pageInput.value);
    if (page >= 1 && page <= pdf.numPages) viewer.currentPageNumber = page;
    else pageInput.value = String(viewer.currentPageNumber);
  });
  const pageTotal = document.createElement("span");
  pageTotal.className = "pdf-page-total";
  pageTotal.textContent = `/ ${pdf.numPages}`;
  eventBus.on("pagechanging", ({ pageNumber }: { pageNumber: number }) => {
    pageInput.value = String(pageNumber);
  });

  // Search: Enter finds the next match, Shift+Enter the previous one.
  const searchInput = document.createElement("input");
  searchInput.className = "pdf-search";
  searchInput.type = "search";
  searchInput.placeholder = "Search";
  const search = (again: boolean, findPrevious = false) =>
    eventBus.dispatch("find", {
      source: searchInput,
      type: again ? "again" : "",
      query: searchInput.value,
      caseSensitive: false,
      entireWord: false,
      highlightAll: true,
      findPrevious,
      matchDiacritics: false,
    });
  searchInput.addEventListener("input", () => search(false));
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") search(true, e.shiftKey);
  });

  toolbar.append(
    button("−", "Zoom out", () => viewer.decreaseScale()),
    button("+", "Zoom in", () => viewer.increaseScale()),
    button("Fit width", "Fit page width", () => {
      viewer.currentScaleValue = "page-width";
    }),
    pageInput,
    pageTotal,
    searchInput,
  );

  return () => {
    viewer.setDocument(null as never);
    linkService.setDocument(null);
    loadingTask.destroy();
  };
};
