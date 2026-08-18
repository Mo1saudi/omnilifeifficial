// Real diagnosis: find the FIRST syntax error in parse diagnostics with full context
import fs from "fs";
import * as ts from "typescript";

const fileName = "server/routers/omniAuth.ts";
const src = fs.readFileSync(fileName, "utf8");
const sourceFile = ts.createSourceFile(fileName, src, ts.ScriptTarget.Latest, true);

const program = ts.createProgram([fileName], {
  noEmit: true,
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  esModuleInterop: true,
  strict: false,
  skipLibCheck: true,
});
const diag = program.getSyntacticDiagnostics(sourceFile)[0];
if (!diag) { console.log("no syntactic diag"); process.exit(0); }
const line = sourceFile.getLineAndCharacterOfPosition(diag.start ?? 0);
console.log("diag:", ts.flattenDiagnosticMessageText(diag.messageText, "\n"), "at line", line.line + 1, "col", line.character + 1);
// print a window around it
const p = diag.start ?? 0;
const windowStart = Math.max(0, p - 250);
console.log("--- context before ---");
console.log(src.slice(windowStart, p + 60));
console.log("--- end context ---");
