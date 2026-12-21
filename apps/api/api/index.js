// Vercel serves every file in api/ as a function. vercel.json sends all routes here.
// The handler is compiled to dist/ by the build command (see vercel.json).
export { default } from "../dist/vercel.js";
