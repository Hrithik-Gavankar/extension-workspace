import * as vscode from "vscode";

/**
 * Scans documents for TODO/FIXME/HACK comments and reports them as diagnostics.
 *
 * Diagnostics are the squiggly underlines you see in VS Code for errors/warnings.
 * The Ansible extension creates diagnostics for ansible-lint violations.
 * We do the same pattern but scan for TODO comments instead.
 *
 * Flow:
 * 1. Create a DiagnosticCollection (a namespace for our warnings)
 * 2. Listen for document open/change/save events
 * 3. Parse the document and create Diagnostic objects
 * 4. Set them on the collection — VS Code renders the squiggles
 */
export class TodoDiagnosticProvider {
  private diagnosticCollection: vscode.DiagnosticCollection;

  private static readonly PATTERNS: { regex: RegExp; severity: vscode.DiagnosticSeverity; tag: string }[] = [
    { regex: /\bTODO\b:?\s*(.*)/gi, severity: vscode.DiagnosticSeverity.Information, tag: "TODO" },
    { regex: /\bFIXME\b:?\s*(.*)/gi, severity: vscode.DiagnosticSeverity.Warning, tag: "FIXME" },
    { regex: /\bHACK\b:?\s*(.*)/gi, severity: vscode.DiagnosticSeverity.Warning, tag: "HACK" },
  ];

  constructor(private context: vscode.ExtensionContext) {
    this.diagnosticCollection =
      vscode.languages.createDiagnosticCollection("myDevtool-todos");
    context.subscriptions.push(this.diagnosticCollection);
  }

  activate(): void {
    // Scan all currently open documents
    vscode.workspace.textDocuments.forEach((doc) => this.scanDocument(doc));

    // Scan when a document is opened or changed
    this.context.subscriptions.push(
      vscode.workspace.onDidOpenTextDocument((doc) => this.scanDocument(doc)),
      vscode.workspace.onDidChangeTextDocument((e) =>
        this.scanDocument(e.document)
      ),
      vscode.workspace.onDidCloseTextDocument((doc) =>
        this.diagnosticCollection.delete(doc.uri)
      )
    );
  }

  scanDocument(document: vscode.TextDocument): void {
    if (document.uri.scheme !== "file") {
      return;
    }

    const diagnostics: vscode.Diagnostic[] = [];
    const text = document.getText();
    const lines = text.split("\n");

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex];

      for (const pattern of TodoDiagnosticProvider.PATTERNS) {
        pattern.regex.lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = pattern.regex.exec(line)) !== null) {
          const startPos = new vscode.Position(lineIndex, match.index);
          const endPos = new vscode.Position(
            lineIndex,
            match.index + match[0].length
          );
          const range = new vscode.Range(startPos, endPos);

          const message = match[1]?.trim()
            ? `${pattern.tag}: ${match[1].trim()}`
            : `${pattern.tag} found`;

          const diagnostic = new vscode.Diagnostic(
            range,
            message,
            pattern.severity
          );
          diagnostic.source = "My DevTool";
          diagnostics.push(diagnostic);
        }
      }
    }

    this.diagnosticCollection.set(document.uri, diagnostics);
  }
}
