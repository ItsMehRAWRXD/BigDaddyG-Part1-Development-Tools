import {
  createConnection,
  TextDocuments,
  ProposedFeatures,
  CompletionItemKind
} from "vscode-languageserver/node.js";
import { TextDocument } from "vscode-languageserver-textdocument";
import fetch from "node-fetch";

const connection = createConnection(ProposedFeatures.all);
const documents = new TextDocuments(TextDocument);

connection.onInitialize(() => ({
  capabilities: {
    textDocumentSync: 1,
    completionProvider: { triggerCharacters: [".", "(", " "] }
  }
}));

connection.onCompletion(async (params) => {
  try {
    const doc = documents.get(params.textDocument.uri);
    const pos = params.position;
    const lines = doc.getText().split(/\r?\n/);
    const prompt = lines.slice(Math.max(0, pos.line - 3), pos.line + 1).join("\n");

    const r = await fetch("http://localhost:3000/completion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, max_tokens: 128 }),
    });

    const { completion } = await r.json();
    
    return [{
      label: completion.split("\n")[0].slice(0, 50),
      kind: CompletionItemKind.Snippet,
      insertText: completion.split("\n")[0],
      detail: "Local LLM"
    }];
  } catch (err) {
    return [];
  }
});

documents.listen(connection);
connection.listen();