import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MenuTreeNode } from '@/interfaces/menu-sidebar.model';

/**
 * Type định nghĩa các vị trí có thể thêm node
 */
export type InsertPosition = 'inside' | 'before' | 'after';

/**
 * Service xử lý logic cho tree drag-drop
 * Quản lý toàn bộ thao tác với cấu trúc cây menu như thêm, sửa, xóa, di chuyển node
 */
@Injectable({
  providedIn: 'root',
})
export class TreeDatabase {
  // Observable theo dõi sự thay đổi của dữ liệu cây
  // dataMenuChangeM = new BehaviorSubject<MenuTreeNode[]>([]);
  dataMenuChange = new BehaviorSubject<MenuTreeNode[]>([]);

  // Getter để lấy dữ liệu hiện tại của cây
  // get data(): MenuTreeNode[] {
  //   return this.dataMenuChange.value;
  // }

  get dataMenu(): MenuTreeNode[] {
    return this.dataMenuChange.value;
  }

  constructor() {
    this.initialize();
  }

  // Khởi tạo cây rỗng
  initialize() {
    this.dataMenuChange.next([]);
  }

  /**
   * Cập nhật toàn bộ dữ liệu cho cây
   * @param data Mảng các node mới
   */
  updateTreeData(data: MenuTreeNode[]) {
    this.dataMenuChange.next(data);
  }

  /**
   * Tạo một node mới từ node gốc
   * @param sourceNode Node gốc để copy thông tin
   * @param parentId ID của node cha (có thể null)
   */
  private createNewNode(
    sourceNode: MenuTreeNode,
    parentId: string | null
  ): MenuTreeNode {
    return {
      menuId: sourceNode.menuId,
      parentId: parentId,
      menuName: sourceNode.menuName,
      icon: sourceNode.icon,
      menuUrl: sourceNode.menuUrl,
      description: sourceNode.description,
      sortNumber: sourceNode.sortNumber,
      children: [],
      isChecked: false,
    };
  }

  /**
   * Thêm node vào vị trí được chỉ định
   * @param node Node đích để thêm vào
   * @param item Node cần thêm
   * @param position Vị trí thêm (inside/before/after)
   */
  private insertNodeAtPosition(
    node: MenuTreeNode,
    item: MenuTreeNode,
    position: InsertPosition
  ): MenuTreeNode {
    const parentNode =
      position === 'inside' ? node : this.getParentFromNodes(node);
    const newItem = this.createNewNode(item, parentNode?.menuId || null);

    if (position === 'inside' && parentNode) {
      if (!parentNode.children) {
        parentNode.children = [];
      }
      parentNode.children.push(newItem);
    } else {
      const targetArray = parentNode?.children || this.dataMenu;
      const index = targetArray.indexOf(node);
      const insertIndex = position === 'before' ? index : index + 1;
      targetArray.splice(insertIndex, 0, newItem);
    }

    this.dataMenuChange.next(this.dataMenu);
    return newItem;
  }

  /**
   * Copy một node và paste vào vị trí được chỉ định
   * @param from Node nguồn
   * @param to Node đích
   * @param position Vị trí paste (inside/before/after)
   */
  private copyPasteAtPosition(
    from: MenuTreeNode,
    to: MenuTreeNode,
    position: InsertPosition
  ): MenuTreeNode {
    const newItem = this.insertNodeAtPosition(to, from, position);
    if (from.children) {
      for (const child of from.children) {
        this.copyPasteByAction(child, newItem, 'inside');
      }
    }
    return newItem;
  }

  /**
   * Tìm node cha của một node trong toàn bộ cây
   * @param node Node cần tìm cha
   * @returns Node cha hoặc null nếu không tìm thấy
   */
  getParentFromNodes(node: MenuTreeNode): MenuTreeNode | null {
    for (const currentRoot of this.dataMenu) {
      const parent = this.getParent(currentRoot, node);
      if (parent) {
        return parent;
      }
    }
    return null;
  }

  /**
   * Tìm node cha từ một nhánh con của cây
   * @param currentRoot Node gốc của nhánh con
   * @param node Node cần tìm cha
   * @returns Node cha hoặc null nếu không tìm thấy
   */
  getParent(
    currentRoot: MenuTreeNode,
    node: MenuTreeNode
  ): MenuTreeNode | null {
    if (currentRoot.children && currentRoot.children.length > 0) {
      for (const child of currentRoot.children) {
        if (child === node) {
          return currentRoot;
        }
        const parent = this.getParent(child, node);
        if (parent) {
          return parent;
        }
      }
    }
    return null;
  }

  /**
   * Cập nhật thông tin của một node
   * @param node Node cần cập nhật
   * @param title Tiêu đề mới
   * @param routerLink Đường dẫn mới
   * @param icon Icon mới
   */
  updateItem(
    node: MenuTreeNode,
    title: string,
    menuUrl: string,
    icon: string
  ) {
    node.menuName = title;
    node.menuUrl = menuUrl;
    node.icon = icon;
    this.dataMenuChange.next(this.dataMenu);
  }

  /**
   * Xóa một node khỏi cây
   * @param node Node cần xóa
   */
  deleteItem(node: MenuTreeNode) {
    this.deleteNode(this.dataMenu, node);
    this.dataMenuChange.next(this.dataMenu);
  }

  /**
   * Copy một node và paste vào vị trí được chỉ định
   * @param from Node nguồn
   * @param to Node đích
   * @param action Vị trí paste ('before'/'after'/'inside')
   * @returns Node mới được tạo ra
   */
  copyPasteByAction(
    from: MenuTreeNode,
    to: MenuTreeNode,
    action: string
  ): MenuTreeNode {
    // Action is already in the correct format (before/after/inside)
    return this.copyPasteAtPosition(from, to, action as InsertPosition);
  }

  /**
   * Xóa một node khỏi mảng nodes
   * @param nodes Mảng nodes cần xóa
   * @param nodeToDelete Node cần xóa
   */
  private deleteNode(nodes: MenuTreeNode[], nodeToDelete: MenuTreeNode) {
    const index = nodes.indexOf(nodeToDelete);
    if (index > -1) {
      nodes.splice(index, 1);
    } else {
      for (const node of nodes) {
        if (node.children && node.children.length > 0) {
          this.deleteNode(node.children, nodeToDelete);
        }
      }
    }
  }
}
