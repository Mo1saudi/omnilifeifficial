// Diagnose the exact character at the reported error position using the real TS compiler
import fs from "fs";
import * as ts from "typescript";

const fileName = "server/routers/omniAuth.ts";
const src = fs.readFileSync(fileName, "utf8");

const sourceFile = ts.createSourceFile(fileName, src, ts.ScriptTarget.Latest, true);
const diagnostics = [];

// Walk tokens to find mismatched punctuation
function visit(node) {
  if (node.kind === ts.SyntaxKind.ErroneousToken) {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
    diagnostics.push({ line: line + 1, character: character + 1, text: node.getText(), kind: node.kind });
  }
  ts.forEachChild(node, visit);
}
visit(sourceFile);

// Also do a quick parse with a syntax checker
const program = ts.createProgram([fileName], { noEmit: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, esModuleInterop: true, strict: false, skipLibCheck: true, moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: false });
for (const diag of program.getSyntacticDiagnostics(sourceFile)) {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(diag.start ?? 0);
  console.log("SYNTAX DIAG line", line + 1, "col", character + 1, ts.flattenDiagnosticMessageText(diag.messageText, "\n"));
}
if (diagnostics.length) {
  console.log("ERRONEOUS TOKENS:", JSON.stringify(diagnostics, null, 2));
} else {
  console.log("no erroneous tokens found");
}
