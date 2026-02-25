import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { MenuTreeViewNode } from "../../interfaces/menu-tree-view.interface";

@Component({
  selector: "lib-menu-tree-view",
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: "./menu-tree-view.component.html",
  styleUrls: ["./menu-tree-view.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuTreeViewComponent {
  @Input() treeData: MenuTreeViewNode[] = [];
  @Input() selectedKey?: string | null;

  @Output() readonly childClick = new EventEmitter<MenuTreeViewNode>();

  handleNodeClick(node: MenuTreeViewNode): void {
    if (this.hasChildren(node)) {
      node.expanded = !node.expanded;
    }
  }

  hasChildren(node: MenuTreeViewNode): boolean {
    return Array.isArray(node?.children) && node.children.length > 0;
  }

  isParentActive(parent: MenuTreeViewNode): boolean {
    return this.isNodeOrDescendantSelected(parent, false);
  }

  isNodeSelected(node: MenuTreeViewNode): boolean {
    return !!this.selectedKey && node.key === this.selectedKey;
  }

  onChildClick(node: MenuTreeViewNode): void {
    this.childClick.emit(node);
  }

  private isNodeOrDescendantSelected(
    node: MenuTreeViewNode,
    includeSelf = true
  ): boolean {
    if (includeSelf && this.isNodeSelected(node)) {
      return true;
    }

    if (!node.children || node.children.length === 0) {
      return false;
    }

    return node.children.some((child) =>
      this.isNodeOrDescendantSelected(child, true)
    );
  }
}
