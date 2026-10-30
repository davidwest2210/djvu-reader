// macOS menu bar. Replaces Tauri's default menu so it gets File → Open File… (⌘O)
// while keeping the standard app, Edit (copy/paste) and Window menus.

import { Menu } from "@tauri-apps/api/menu";

export async function setupAppMenu(onOpenFile: () => void): Promise<void> {
  const menu = await Menu.new({
    items: [
      {
        text: "DjVu Reader",
        items: [
          { item: { About: null } },
          { item: "Separator" },
          { item: "Services" },
          { item: "Separator" },
          { item: "Hide" },
          { item: "HideOthers" },
          { item: "ShowAll" },
          { item: "Separator" },
          { item: "Quit" },
        ],
      },
      {
        text: "File",
        items: [
          { id: "open-file", text: "Open File…", accelerator: "CmdOrCtrl+O", action: onOpenFile },
          { item: "Separator" },
          { item: "CloseWindow" },
        ],
      },
      {
        text: "Edit",
        items: [
          { item: "Undo" },
          { item: "Redo" },
          { item: "Separator" },
          { item: "Cut" },
          { item: "Copy" },
          { item: "Paste" },
          { item: "SelectAll" },
        ],
      },
      {
        text: "View",
        items: [{ item: "Fullscreen" }],
      },
      {
        text: "Window",
        items: [{ item: "Minimize" }, { item: "Maximize" }, { item: "Separator" }, { item: "BringAllToFront" }],
      },
    ],
  });
  await menu.setAsAppMenu();
}
