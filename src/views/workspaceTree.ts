import * as vscode from "vscode";
import * as os from "os";
import * as path from "path";
import * as fs from "fs";

/**
 * A TreeDataProvider that populates the sidebar view.
 *
 * TreeViews are the standard way to show hierarchical data in VS Code's sidebar.
 * The Ansible extension uses this pattern for its sidebar showing:
 * - Execution environment info
 * - Lightspeed status
 * - Playbook tools
 *
 * You implement two methods:
 * - getTreeItem(): how to render each node
 * - getChildren(): what children a node has (or root items if no parent)
 */
export class WorkspaceTreeProvider
  implements vscode.TreeDataProvider<InfoItem>
{
  private _onDidChangeTreeData = new vscode.EventEmitter<
    InfoItem | undefined
  >();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: InfoItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: InfoItem): Promise<InfoItem[]> {
    if (element) {
      return element.children ?? [];
    }

    // Root-level items
    return [
      this.getEnvironmentSection(),
      this.getWorkspaceSection(),
      this.getEditorSection(),
    ];
  }

  private getEnvironmentSection(): InfoItem {
    const section = new InfoItem(
      "Environment",
      vscode.TreeItemCollapsibleState.Expanded
    );
    section.iconPath = new vscode.ThemeIcon("server-environment");
    section.children = [
      InfoItem.leaf("Node", process.version),
      InfoItem.leaf("OS", `${os.type()} ${os.arch()}`),
      InfoItem.leaf("VS Code", vscode.version),
      InfoItem.leaf("CPUs", `${os.cpus().length} cores`),
    ];
    return section;
  }

  private getWorkspaceSection(): InfoItem {
    const section = new InfoItem(
      "Workspace",
      vscode.TreeItemCollapsibleState.Expanded
    );
    section.iconPath = new vscode.ThemeIcon("folder");

    const folders = vscode.workspace.workspaceFolders;
    if (!folders?.length) {
      section.children = [InfoItem.leaf("Status", "No workspace open")];
      return section;
    }

    const root = folders[0].uri.fsPath;
    const folderName = path.basename(root);

    let fileCount = 0;
    try {
      fileCount = fs.readdirSync(root).length;
    } catch {
      fileCount = -1;
    }

    section.children = [
      InfoItem.leaf("Name", folderName),
      InfoItem.leaf("Path", root),
      InfoItem.leaf(
        "Root items",
        fileCount >= 0 ? `${fileCount}` : "unable to read"
      ),
    ];
    return section;
  }

  private getEditorSection(): InfoItem {
    const section = new InfoItem(
      "Editor",
      vscode.TreeItemCollapsibleState.Expanded
    );
    section.iconPath = new vscode.ThemeIcon("edit");

    const tabCount = vscode.window.tabGroups.all.reduce(
      (sum, group) => sum + group.tabs.length,
      0
    );
    const activeFile =
      vscode.window.activeTextEditor?.document.fileName ?? "none";

    section.children = [
      InfoItem.leaf("Open tabs", `${tabCount}`),
      InfoItem.leaf("Active file", path.basename(activeFile)),
    ];
    return section;
  }
}

class InfoItem extends vscode.TreeItem {
  children?: InfoItem[];

  constructor(
    label: string,
    collapsibleState: vscode.TreeItemCollapsibleState = vscode
      .TreeItemCollapsibleState.None
  ) {
    super(label, collapsibleState);
  }

  static leaf(key: string, value: string): InfoItem {
    const item = new InfoItem(
      `${key}: ${value}`,
      vscode.TreeItemCollapsibleState.None
    );
    item.iconPath = new vscode.ThemeIcon("circle-filled");
    return item;
  }
}
