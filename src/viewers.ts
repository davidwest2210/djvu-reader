// Maps file extensions to viewers. Each viewer renders file bytes into a container
// and may put its own controls into the toolbar slot. It can return a cleanup
// function, called before the next file is opened.

import { bookViewer } from "./book";
import { djvuViewer } from "./djvu";
import { docxViewer } from "./docx";
import { pdfViewer } from "./pdf";
import { sheetViewer } from "./sheet";
import { textViewer } from "./text";

type Cleanup = () => void;

export type Viewer = (
  container: HTMLElement,
  data: ArrayBuffer,
  fileName: string,
  toolbar: HTMLElement,
) => void | Cleanup | Promise<void | Cleanup>;

interface Format {
  label: string;
  extensions: string[];
  viewer: Viewer;
}

export const FORMATS: Format[] = [
  { label: "DjVu", extensions: ["djvu", "djv"], viewer: djvuViewer },
  { label: "Book", extensions: ["epub", "fb2", "mobi", "azw3", "cbz"], viewer: bookViewer },
  { label: "PDF", extensions: ["pdf"], viewer: pdfViewer },
  { label: "Text", extensions: ["txt", "md", "markdown"], viewer: textViewer },
  { label: "Word", extensions: ["docx"], viewer: docxViewer },
  { label: "Spreadsheet", extensions: ["xlsx", "xls"], viewer: sheetViewer },
];

export const ALL_EXTENSIONS = FORMATS.flatMap((f) => f.extensions);

export function findFormat(fileName: string): Format | undefined {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return FORMATS.find((f) => f.extensions.includes(ext));
}
