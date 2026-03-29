import * as vscode from "vscode";

/**
 * Creates a status bar item that shows the number of open editors.
 *
 * Status bar items sit at the bottom of VS Code. Many extensions use them:
 * - Git shows branch name
 * - ESLint shows error count
 * - Ansible shows the Python interpreter path
 *
 * The item updates whenever you open/close tabs.
 */
export function createStatusBarItem(
  context: vscode.ExtensionContext
): vscode.StatusBarItem {
  const item = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );

  item.command = "myDevtool.showSystemInfo";
  item.tooltip = "Click to show system info";

  function updateStatusBar(): void {
    const tabCount = vscode.window.tabGroups.all.reduce(
      (sum, group) => sum + group.tabs.length,
      0
    );
    item.text = `$(tools) DevTool: ${tabCount} tab${tabCount !== 1 ? "s" : ""}`;
    item.show();
  }

  updateStatusBar();

  // Re-update whenever tabs change
  context.subscriptions.push(
    vscode.window.tabGroups.onDidChangeTabs(() => updateStatusBar()),
    item
  );

  return item;
}
