import * as vscode from "vscode";
import * as os from "os";

/**
 * Registers the "Show System Info" command.
 *
 * How commands work in VS Code:
 * 1. You declare them in package.json under contributes.commands (gives them a palette entry)
 * 2. You register a handler here with vscode.commands.registerCommand()
 * 3. The command ID must match exactly: "myDevtool.showSystemInfo"
 *
 * The Ansible extension does the same for commands like
 * "ansible.playbook.run" or "ansible.vault.encrypt".
 */
export function registerSystemInfoCommand(
  context: vscode.ExtensionContext
): void {
  const disposable = vscode.commands.registerCommand(
    "myDevtool.showSystemInfo",
    async () => {
      const workspaceFolders = vscode.workspace.workspaceFolders;
      const workspacePath =
        workspaceFolders?.[0]?.uri.fsPath ?? "No workspace open";

      const info = [
        `**OS:** ${os.type()} ${os.release()} (${os.arch()})`,
        `**Node:** ${process.version}`,
        `**VS Code:** ${vscode.version}`,
        `**Workspace:** ${workspacePath}`,
        `**CPUs:** ${os.cpus().length} cores`,
        `**Memory:** ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB total, ${(os.freemem() / 1024 / 1024 / 1024).toFixed(1)} GB free`,
        `**User:** ${os.userInfo().username}`,
        `**Uptime:** ${(os.uptime() / 3600).toFixed(1)} hours`,
      ];

      const panel = vscode.window.createWebviewPanel(
        "systemInfo",
        "System Info — My DevTool",
        vscode.ViewColumn.One,
        {}
      );

      panel.webview.html = getWebviewHtml(info);
    }
  );

  // Adding to subscriptions ensures cleanup when extension deactivates
  context.subscriptions.push(disposable);
}

function getWebviewHtml(infoLines: string[]): string {
  const rows = infoLines
    .map((line) => {
      const [label, ...rest] = line.split(":** ");
      const key = label.replace("**", "");
      const value = rest.join(":** ");
      return `<tr><td class="key">${key}</td><td>${value}</td></tr>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: var(--vscode-font-family, system-ui);
      padding: 20px;
      color: var(--vscode-foreground);
      background: var(--vscode-editor-background);
    }
    h1 { font-size: 1.4em; margin-bottom: 16px; }
    table { border-collapse: collapse; width: 100%; }
    td { padding: 8px 12px; border-bottom: 1px solid var(--vscode-widget-border, #333); }
    .key { font-weight: 600; white-space: nowrap; opacity: 0.8; }
  </style>
</head>
<body>
  <h1>🖥 System Information</h1>
  <table>${rows}</table>
</body>
</html>`;
}
