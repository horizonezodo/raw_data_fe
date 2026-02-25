import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from "@angular/core";
import {
  MenuTreeSelection,
  MenuTreeSelectNode,
} from "../../interfaces/menu-tree-select.interface";
import { MenuTreeNodeComponent } from "./menu-tree-node/menu-tree-node.component";

@Component({
  selector: "lib-menu-tree-select",
  imports: [MenuTreeNodeComponent],
  templateUrl: "./menu-tree-select.component.html",
  styleUrl: "./menu-tree-select.component.scss",
})
export class MenuTreeSelectComponent implements OnInit, OnChanges {
  @Input() treeData: MenuTreeSelectNode[] = [];
  @Input() initializeAllChecked = true;
  @Output() selectionChange = new EventEmitter<MenuTreeSelection[]>();

  checkedMap: { [key: string]: boolean } = {};
  private isInitializing = false;

  ngOnInit(): void {
    this.isInitializing = true;
    // Đảm bảo uniqueKey được tạo trước
    this.treeData = this.assignUniqueKeys(this.treeData);
    for (const node of this.treeData) {
      node.expanded = true;
    }
    if (this.initializeAllChecked) {
      this.selectAll(false);
    }
    // Sử dụng setTimeout để đảm bảo tất cả child components đã được khởi tạo
    setTimeout(() => {
      this.isInitializing = false;
      if (this.initializeAllChecked) {
        this.emitSelectionChange();
      }
    }, 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["treeData"]) {
      this.isInitializing = true;
      this.treeData = this.assignUniqueKeys(this.treeData);
      // Nếu đã khởi tạo và cần check all, gọi lại selectAll
      if (this.initializeAllChecked) {
        this.selectAll(false);
      }
      // Sử dụng setTimeout để đảm bảo tất cả child components đã được khởi tạo
      setTimeout(() => {
        this.isInitializing = false;
        if (this.initializeAllChecked) {
          this.emitSelectionChange();
        }
      }, 0);
    }
  }

  onCheckChanged() {
    // Chỉ emit khi không phải đang khởi tạo
    if (!this.isInitializing) {
      this.emitSelectionChange();
    }
  }

  emitSelectionChange() {
    const selected: MenuTreeSelection[] = [];

    const collect = (node: MenuTreeSelectNode) => {
      const selectedChildren: string[] = [];

      if (node.children) {
        for (const child of node.children) {
          if (this.checkedMap[child.uniqueKey]) {
            selectedChildren.push(child.code);
          }
          if (child.children) collect(child);
        }
      }

      if (selectedChildren.length > 0) {
        selected.push({
          code: node.code,
          key: node.uniqueKey,
          selectedChildCodes: selectedChildren,
          parentCode: null,
        });
      }
    };

    for (const node of this.treeData) {
      collect(node);
    }
    this.selectionChange.emit(selected);
  }

  public selectAll(shouldEmit = true) {
    const checkAll = (node: MenuTreeSelectNode) => {
      // Dùng uniqueKey thay vì code để đồng nhất với menu-tree-node
      if (node.uniqueKey) {
        this.checkedMap[node.uniqueKey] = true;
      }
      if (node.children) {
        for (const child of node.children) {
          checkAll(child);
        }
      }
    };
    for (const node of this.treeData) {
      checkAll(node);
    }
    if (shouldEmit && !this.isInitializing) {
      this.emitSelectionChange();
    }
  }

  public clearAll() {
    this.checkedMap = {};
    if (!this.isInitializing) {
      this.emitSelectionChange();
    }
  }

  assignUniqueKeys(
    nodes: MenuTreeSelectNode[] | undefined,
    parentPath = ""
  ): MenuTreeSelectNode[] {
    if (!Array.isArray(nodes)) return [];

    return nodes.map((node) => {
      // Đồng nhất format với menu-tree-node: dùng dấu ':' thay vì '-'
      const currentPath = parentPath ? `${parentPath}:${node.code}` : node.code;
      const newNode: MenuTreeSelectNode = {
        ...node,
        uniqueKey: currentPath,
        children: node.children
          ? this.assignUniqueKeys(node.children, currentPath)
          : undefined,
        expanded: false,
      };
      return newNode;
    });
  }
}
