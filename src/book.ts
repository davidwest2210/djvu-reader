// E-book viewer (EPUB, FB2, MOBI, AZW3, CBZ) built on foliate-js
// (see public/vendor/foliate-js/README-vendor.md).
// The library is loaded only when the first book is opened.

import { openUrl } from "@tauri-apps/plugin-opener";
import type { Viewer } from "./viewers";

interface TocItem {
  label: string;
  href: string;
  subitems?: TocItem[];
}

interface FoliateView extends HTMLElement {
  book: {
    toc?: TocItem[];
    transformTarget?: EventTarget;
  };
  renderer: HTMLElement & {
    setStyles?(css: string): void;
    next(): Promise<void>;
  };
  open(file: File): Promise<void>;
  close(): void;
  goTo(href: string): Promise<void>;
  goLeft(): Promise<void>;
  goRight(): Promise<void>;
}

const FONT_SIZES = [80, 90, 100, 110, 120, 135, 150, 175, 200];
let fontSizeIndex = FONT_SIZES.indexOf(100);
let libraryLoading: Promise<unknown> | null = null;

function loadLibrary(): Promise<unknown> {
  // A variable URL keeps Vite from trying to bundle files that live in /public.
  const url = "/vendor/foliate-js/view.js";
  libraryLoading ??= import(/* @vite-ignore */ url);
  return libraryLoading;
}

// Styles injected into the book's pages.
function bookCss(fontPercent: number): string {
  return `
    html {
      color-scheme: light dark;
      font-size: ${fontPercent}%;
    }
    @media (prefers-color-scheme: dark) {
      a:link { color: lightblue; }
    }
    p, li, blockquote, dd {
      line-height: 1.5;
      -webkit-hyphens: auto;
      hyphens: auto;
      widows: 2;
    }
    pre {
      white-space: pre-wrap !important;
    }
  `;
}

function button(label: string, title: string, onClick: () => void): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.title = title;
  el.addEventListener("click", onClick);
  return el;
}

function buildToc(items: TocItem[], onSelect: (href: string) => void): HTMLUListElement {
  const list = document.createElement("ul");
  for (const item of items) {
    const li = document.createElement("li");
    li.appendChild(button(item.label.trim() || "Untitled", item.label, () => onSelect(item.href)));
    if (item.subitems?.length) li.appendChild(buildToc(item.subitems, onSelect));
    list.appendChild(li);
  }
  return list;
}

export const bookViewer: Viewer = async (container, data, fileName, toolbar) => {
  await loadLibrary();

  const layout = document.createElement("div");
  layout.className = "book-layout";
  const tocPanel = document.createElement("aside");
  tocPanel.className = "toc-panel";
  tocPanel.hidden = true;
  const view = document.createElement("foliate-view") as FoliateView;
  view.className = "book-view";
  layout.append(tocPanel, view);
  container.appendChild(layout);

  await view.open(new File([data], fileName));

  // Don't let one broken resource (image, font) stop the whole chapter from loading.
  view.book.transformTarget?.addEventListener("data", (event) => {
    const detail = (event as CustomEvent).detail;
    detail.data = Promise.resolve(detail.data).catch((e: unknown) => {
      console.error(`Failed to load ${detail.name}`, e);
      return "";
    });
  });

  // Web links in the book open in the system browser instead of a new app window.
  view.addEventListener("external-link", (event) => {
    event.preventDefault();
    const href: string = (event as CustomEvent).detail.href_;
    if (/^(https?|mailto):/.test(href)) openUrl(href);
  });

  const applyStyles = () => view.renderer.setStyles?.(bookCss(FONT_SIZES[fontSizeIndex]));
  applyStyles();
  await view.renderer.next();

  const onKeydown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") view.goLeft();
    else if (e.key === "ArrowRight") view.goRight();
  };
  document.addEventListener("keydown", onKeydown);
  // Each chapter is rendered in its own iframe, so listen for keys there too.
  view.addEventListener("load", (event) => {
    (event as CustomEvent).detail.doc.addEventListener("keydown", onKeydown);
  });

  const progress = document.createElement("span");
  progress.className = "book-progress";
  view.addEventListener("relocate", (event) => {
    const { fraction } = (event as CustomEvent).detail;
    progress.textContent = `${Math.round((fraction ?? 0) * 100)}%`;
  });

  const toc = view.book.toc ?? [];
  if (toc.length) {
    tocPanel.appendChild(
      buildToc(toc, (href) => {
        view.goTo(href).catch((e) => console.error(e));
        tocPanel.hidden = true;
      }),
    );
    toolbar.appendChild(
      button("Contents", "Table of contents", () => {
        tocPanel.hidden = !tocPanel.hidden;
      }),
    );
  }

  const changeFontSize = (delta: number) => {
    fontSizeIndex = Math.min(FONT_SIZES.length - 1, Math.max(0, fontSizeIndex + delta));
    applyStyles();
  };

  toolbar.append(
    button("‹", "Previous page (←)", () => view.goLeft()),
    button("›", "Next page (→)", () => view.goRight()),
    button("A−", "Smaller text", () => changeFontSize(-1)),
    button("A+", "Larger text", () => changeFontSize(1)),
    progress,
  );

  return () => {
    document.removeEventListener("keydown", onKeydown);
    view.close();
  };
};
