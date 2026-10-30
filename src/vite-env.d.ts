/// <reference types="vite/client" />

// mammoth's browser bundle has no types of its own; it exposes the same API as the main package.
declare module "mammoth/mammoth.browser.js" {
  const mammoth: typeof import("mammoth");
  export default mammoth;
}
