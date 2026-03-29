import * as vscode from "vscode";
import { registerSystemInfoCommand } from "./commands/systemInfo";
import { createStatusBarItem } from "./statusBar";
import { WorkspaceTreeProvider } from "./views/workspaceTree";
import { TodoDiagnosticProvider } from "./diagnostics/todoDiagnostics";

/**
 * Called by VS Code when the extension is activated.
 * This is the entry point — equivalent to a main() function.
 *
 * The Ansible extension's activate() registers language clients,
 * commands, webviews, etc. Ours does the same pattern, just simpler.
 */
export function activate(context: vscode.ExtensionContext): void {
  console.log("[My DevTool] Extension is now active!");

  // 1. Register commands (like Ansible registers playbook/vault commands)
  registerSystemInfoCommand(context);

  // 2. Status bar item (shows persistent info at the bottom)
  createStatusBarItem(context);

  // 3. Sidebar tree view (like Ansible's sidebar with environment info)
  const treeProvider = new WorkspaceTreeProvider();
  vscode.window.registerTreeDataProvider(
    "myDevtool.workspaceView",
    treeProvider
  );

  // 4. Diagnostics for TODO comments (like Ansible's linting diagnostics)
  const todoDiagnostics = new TodoDiagnosticProvider(context);
  todoDiagnostics.activate();

  // Register the manual scan command
  context.subscriptions.push(
    vscode.commands.registerCommand("myDevtool.scanTodos", () => {
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        todoDiagnostics.scanDocument(editor.document);
        vscode.window.showInformationMessage("TODO scan complete!");
      }
    })
  );
}

/**
 * Called when the extension is deactivated (VS Code closing, extension disabled).
 * Clean up resources here. For us, VS Code handles disposal via
 * context.subscriptions, so this can be empty.
 */
export function deactivate(): void {
  console.log("[My DevTool] Extension deactivated.");
}
