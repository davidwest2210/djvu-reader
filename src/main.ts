import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open } from "@tauri-apps/plugin-dialog";
import { openUrl } from "@tauri-apps/plugin-opener";
import { setupAppMenu } from "./menu";
import { ALL_EXTENSIONS, findFormat } from "./viewers";

const toolbarEl = document.querySelector<HTMLElement>("#toolbar")!;
const viewerEl = document.querySelector<HTMLElement>("#viewer")!;
const fileNameEl = document.querySelector<HTMLElement>("#file-name")!;
const dropOverlayEl = document.querySelector<HTMLElement>("#drop-overlay")!;
const toolbarExtraEl = document.querySelector<HTMLElement>("#toolbar-extra")!;

let cleanupViewer: (() => void) | null = null;

function closeCurrentViewer() {
  cleanupViewer?.();
  cleanupViewer = null;
  toolbarExtraEl.innerHTML = "";
}

function showMessage(title: string, hint = "") {
  viewerEl.innerHTML = `
    <div class="placeholder">
      <p class="placeholder-title"></p>
      <p class="placeholder-hint"></p>
    </div>`;
  viewerEl.querySelector(".placeholder-title")!.textContent = title;
  viewerEl.querySelector(".placeholder-hint")!.textContent = hint;
}

async function openPath(path: string) {
  closeCurrentViewer();
  const fileName = path.split("/").pop() ?? path;
  toolbarEl.hidden = false;
  fileNameEl.textContent = fileName;
  document.title = `${fileName} — DjVu Reader`;

  const format = findFormat(fileName);
  if (!format) {
    showMessage("This format is not supported", fileName);
    return;
  }

  showMessage("Opening…");
  try {
    const data = await invoke<ArrayBuffer>("read_file", { path });
    viewerEl.innerHTML = "";
    cleanupViewer = (await format.viewer(viewerEl, data, fileName, toolbarExtraEl)) || null;
  } catch (e) {
    closeCurrentViewer();
    showMessage("Could not open the file", String(e));
  }
}

async function chooseFile() {
  const path = await open({
    multiple: false,
    filters: [{ name: "Books and documents", extensions: ALL_EXTENSIONS }],
  });
  if (path) await openPath(path);
}

document.querySelector("#open-btn")!.addEventListener("click", chooseFile);
document.querySelector("#choose-btn")!.addEventListener("click", chooseFile);
// ⌘O comes from the File menu.
setupAppMenu(chooseFile);

// Links inside documents must never navigate the app window away:
// web links open in the system browser, in-page anchors (#...) work as usual.
document.addEventListener("click", (e) => {
  if (e.defaultPrevented) return;
  const link = e
    .composedPath()
    .find((el): el is HTMLAnchorElement => el instanceof HTMLAnchorElement && el.href !== "");
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (url.origin === location.origin && url.pathname === location.pathname && url.hash) return;
  e.preventDefault();
  if (["http:", "https:", "mailto:"].includes(url.protocol)) openUrl(url.href);
});

getCurrentWebview().onDragDropEvent((event) => {
  const payload = event.payload;
  if (payload.type === "enter" || payload.type === "over") {
    dropOverlayEl.hidden = false;
  } else if (payload.type === "drop") {
    dropOverlayEl.hidden = true;
    if (payload.paths.length > 0) openPath(payload.paths[0]);
  } else {
    dropOverlayEl.hidden = true;
  }
});
