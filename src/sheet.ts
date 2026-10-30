// Spreadsheet (XLSX, XLS) viewer built on SheetJS, with Excel-like sheet tabs at the bottom.

import type { Viewer } from "./viewers";

export const sheetViewer: Viewer = async (container, data) => {
  const [XLSX, { default: DOMPurify }] = await Promise.all([import("xlsx"), import("dompurify")]);
  const workbook = XLSX.read(data, { type: "array" });

  const layout = document.createElement("div");
  layout.className = "sheet-layout";
  const tableWrap = document.createElement("div");
  tableWrap.className = "sheet-table";
  const tabs = document.createElement("nav");
  tabs.className = "sheet-tabs";
  layout.append(tableWrap, tabs);
  container.appendChild(layout);

  const showSheet = (name: string) => {
    const html = XLSX.utils.sheet_to_html(workbook.Sheets[name], { header: "", footer: "" });
    tableWrap.innerHTML = DOMPurify.sanitize(html);
    tableWrap.scrollTo(0, 0);
    for (const tab of tabs.children) tab.classList.toggle("active", tab.textContent === name);
  };

  for (const name of workbook.SheetNames) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = name;
    tab.addEventListener("click", () => showSheet(name));
    tabs.appendChild(tab);
  }
  tabs.hidden = workbook.SheetNames.length < 2;

  showSheet(workbook.SheetNames[0]);
};
