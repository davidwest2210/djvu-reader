// DjVu viewer built on DjVu.js (see public/vendor/djvujs/README.md).
// The library scripts are loaded only when the first DjVu file is opened.

import type { Viewer } from "./viewers";

interface DjVuViewerInstance {
  configure(options: object): DjVuViewerInstance;
  render(element: HTMLElement): void;
  loadDocument(buffer: ArrayBuffer, name?: string): Promise<void>;
  destroy(): void;
}

declare global {
  interface Window {
    DjVu?: { Viewer: new () => DjVuViewerInstance };
  }
}

let libraryLoading: Promise<void> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

function loadLibrary(): Promise<void> {
  // The viewer expects window.DjVu from the library, so load them in order.
  libraryLoading ??= loadScript("/vendor/djvujs/djvu.js").then(() =>
    loadScript("/vendor/djvujs/djvu_viewer.js"),
  );
  return libraryLoading;
}

export const djvuViewer: Viewer = async (container, data, fileName) => {
  await loadLibrary();

  const host = document.createElement("div");
  host.className = "djvu-host";
  container.appendChild(host);

  const darkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const viewer = new window.DjVu!.Viewer();
  viewer.configure({
    language: "en",
    theme: darkMode ? "dark" : "light",
    uiOptions: {
      hideOpenAndCloseButtons: true,
      hideSaveButton: true,
      hidePrintButton: true,
    },
  });
  viewer.render(host);
  await viewer.loadDocument(data, fileName);

  return () => viewer.destroy();
};
