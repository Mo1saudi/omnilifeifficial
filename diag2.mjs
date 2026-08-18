// Show the token sequence around line 79 col 109 to see what parser sees
import fs from "fs";
import * as ts from "typescript";

const fileName = "server/routers/omniAuth.ts";
const src = fs.readFileSync(fileName, "utf8");
const sourceFile = ts.createSourceFile(fileName, src, ts.ScriptTarget.Latest, true);

function posOf(line, col) {
  let p = 0, l = 1;
  while (l < line) { p = src.indexOf("\n", p) + 1; l++; }
  return p + col - 1;
}

// iterate tokens and print those within ±200 chars of the error position
const errPos = posOf(79, 109);
const lo = posOf(77, 1), hi = posOf(80, 1);
function forEachToken(cb) {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, src);
  while (true) {
    const kind = scanner.scan();
    if (kind === ts.SyntaxKind.EndOfFileToken) break;
    const pos = scanner.getTokenPos();
    const end = scanner.getTextPos();
    const text = src.slice(pos, end);
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(pos);
    cb({ kind: ts.SyntaxKind[kind], pos, end, line: line + 1, col: character + 1, text });
  }
}
const found = [];
forEachToken((t) => {
  if (t.pos >= lo && t.pos <= hi) found.push(t);
});
console.log("tokens in lines 77-80:", found.length);
for (const t of found) console.log(t.line, t.col, t.kind, JSON.stringify(t.text.length > 40 ? t.text.slice(0, 40) + "…" : t.text));
