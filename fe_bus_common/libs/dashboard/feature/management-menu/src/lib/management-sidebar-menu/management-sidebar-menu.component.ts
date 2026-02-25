import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  Action,
  MenuItem,
  MenuTreeNode,
  SidebarMenuService,
} from '@mfe/service-common';
import { DOCUMENT } from '@angular/common';
import { TreeDatabase } from 'admin/data-access';

import { SidebarMenuDialogComponent } from './sidebar-menu-dialog/sidebar-menu-dialog.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ToastService } from '@mfe/service-common';

@Component({
  selector: 'app-management-sidebar-menu',
  templateUrl: './management-sidebar-menu.component.html',
  styleUrls: ['./management-sidebar-menu.component.scss'],
})
export class ManagementSidebarMenuComponent implements OnInit {
  title: string = 'Thông tin Menu';
  subtitle: string = 'Danh sách Menu';

  nodes: MenuTreeNode[] = [];
  dropTargetMenuIds: string[] = [];
  nodeLookup: any = {};
  dropActionTodo: any;

  constructor(
    private toastrService: ToastService,
    private menuService: SidebarMenuService,
    @Inject(DOCUMENT) private document: Document,
    private treeDatabase: TreeDatabase,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.getMenu();
    this.loadMenu();
    this.treeDatabase.dataMenuChange.subscribe((data) => {
      this.nodes = data;
      this.prepareDragDrop(this.nodes);
    });
  }

  getMenu() {
    this.menuService.getMenu().subscribe({
      next: (res) => {
        const sortedData = res.data.sort(
          (a: any, b: any) => a.sortNumber - b.sortNumber
        );
        this.nodes = this.buildTree(sortedData);
        this.treeDatabase.updateTreeData(this.nodes);
        this.prepareDragDrop(this.nodes);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi load menu:', err);
      },
    });
  }

  private buildTree(menuItems: MenuItem[]): MenuTreeNode[] {
    const map = new Map<string, MenuTreeNode>();

    menuItems.forEach((item) => {
      const node: MenuTreeNode = {
        ...item,
        isChecked: false,
        children: [],
      };
      map.set(item.menuId, node);
    });

    const tree: MenuTreeNode[] = [];
    menuItems.forEach((item) => {
      if (item.parentId === null || item.parentId === undefined) {
        tree.push(map.get(item.menuId)!);
      } else {
        const parent = map.get(item.parentId);
        if (parent) {
          parent.children!.push(map.get(item.menuId)!);
        }
      }
    });

    return tree;
  }

  prepareDragDrop(nodes: MenuTreeNode[]) {
    nodes.forEach((node) => {
      if (node.menuId) {
        this.dropTargetMenuIds.push(node.menuId);
      }
      this.nodeLookup[node.menuId] = node;
      if (node.children) {
        this.prepareDragDrop(node.children);
      }
    });
  }

  dragMoved(event: any) {
    const e = this.document.elementFromPoint(
      event.pointerPosition.x,
      event.pointerPosition.y
    );
    if (!e) {
      this.clearDragInfo();
      return;
    }
    const hoveredItem = e.classList.contains('node-item')
      ? e
      : e.closest('.node-item');
    if (!hoveredItem) {
      this.clearDragInfo();
      return;
    }

    this.dropActionTodo = {
      targetId: hoveredItem.getAttribute('data-id'),
    };

    const targetRect = hoveredItem.getBoundingClientRect();
    const oneThird = targetRect.height / 3;

    if (event.pointerPosition.y - targetRect.top < oneThird) {
      this.dropActionTodo['action'] = 'before';
    } else if (event.pointerPosition.y - targetRect.top > 2 * oneThird) {
      this.dropActionTodo['action'] = 'after';
    } else {
      this.dropActionTodo['action'] = 'inside';
    }

    this.showDragInfo();
  }

  drop(event: any) {
    if (!this.dropActionTodo) return;

    const draggedNode = this.nodeLookup[event.item.data];
    const targetNode = this.nodeLookup[this.dropActionTodo.targetId];
    const action = this.dropActionTodo.action;

    this.treeDatabase.copyPasteByAction(draggedNode, targetNode, action);
    this.treeDatabase.deleteItem(draggedNode);

    this.clearDragInfo(true);
    // this.saveMenu();
  }

  showDragInfo() {
    this.clearDragInfo();
    if (this.dropActionTodo) {
      const element = this.document.getElementById(
        'node-' + this.dropActionTodo.targetId
      );
      if (element) {
        element.classList.add('drop-' + this.dropActionTodo.action);
      }
    }
  }

  clearDragInfo(dropped = false) {
    if (dropped) {
      this.dropActionTodo = null;
    }
    this.document
      .querySelectorAll('.drop-before, .drop-after, .drop-inside')
      .forEach((element) => {
        element.classList.remove('drop-before', 'drop-after', 'drop-inside');
      });
  }

  saveMenu() {
    this.menuService.saveMenu(this.flattenMenu(this.nodes)).subscribe({
      next: () => {
        this.toastrService.showSuccess('Menu đã được lưu thành công');
      },
      error: (err) => {
        this.toastrService.showError('Menu lưu thất bại');
        console.error(err);
      },
    });
  }

  flattenMenu(menu: any[]): any[] {
    let flatMenu: any[] = [];

    function traverse(items: any[]) {
      for (let item of items) {
        flatMenu.push({ ...item, children: undefined });
        if (item.children && item.children.length) {
          traverse(item.children);
        }
      }
    }

    traverse(menu);
    return flatMenu;
  }

  openModal(data?: MenuTreeNode, action?: string): void {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(SidebarMenuDialogComponent, {
      data: { data, action },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe((res: boolean) => {
      this.dialog.closeAll();
      if (res) {
        this.getMenu();
      }
    });
  }

  onAdd(data?: MenuTreeNode) {
    this.openModal(data, Action.ADD);
  }

  onEdit(data: MenuTreeNode) {
    this.openModal(data, Action.EDIT);
  }

  deleteMenuItem(data: MenuItem): void {
    this.menuService.deleteMenuItem(data?.menuId).subscribe({
      next: () => {
        this.getMenu();
        this.menuService.changeMenuState(true);
        this.dialog.closeAll();
        this.toastrService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.dialog.closeAll();
        this.toastrService.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  openConfirmDelete(data: MenuItem) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteMenuItem(data);
        }
      },
    });
  }

  loadMenu() {
    this.menuService.currentState.subscribe((state) => {
      if (state) {
        this.getMenu();
      }
    });
  }
}
