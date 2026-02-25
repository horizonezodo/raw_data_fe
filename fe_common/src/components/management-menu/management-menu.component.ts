import { ChangeDetectorRef, Component, DOCUMENT, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { SidebarMenuDialogComponent } from './sidebar-menu-dialog/sidebar-menu-dialog.component';
import {
  Action,
  BtnComponent,
  ConfirmDialogComponent,
  MODAL_SIZE,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { MenuItem, MenuTreeNode } from '@/interfaces/menu-sidebar.model';
import { MenuStateService } from '@/services/menu-state.service';
import { TreeDatabase } from '@/services/tree-database.service';

@Component({
  selector: 'app-management-menu',
  imports: [CommonModule, DragDropModule, TitleFlexComponent, BtnComponent, MatIconModule],
  templateUrl: './management-menu.component.html',
  styleUrl: './management-menu.component.scss',
})
export class ManagementMenuComponent implements OnInit {
  title = 'Thông tin Menu';
  subtitle = 'Danh sách Menu';

  nodes: MenuTreeNode[] = [];
  dropTargetMenuIds: string[] = [];
  nodeLookup: any = {};
  dropActionTodo: any;

  private readonly toastService = inject(ToastService);
  private readonly menuService = inject(MenuStateService);
  private readonly document = inject(DOCUMENT);
  private readonly treeDatabase = inject(TreeDatabase);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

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
        const sortedData = [...res.data];
        sortedData.sort((a: any, b: any) => a.sortNumber - b.sortNumber);
        this.nodes = this.buildTree(sortedData);
        this.treeDatabase.updateTreeData(this.nodes);
        this.prepareDragDrop(this.nodes);
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải menu', 'Lỗi');
      },
    });
  }

  private buildTree(menuItems: MenuItem[]): MenuTreeNode[] {
    const map = new Map<string, MenuTreeNode>();

    for (const item of menuItems) {
      const node: MenuTreeNode = {
        ...item,
        isChecked: false,
        children: [],
      };
      map.set(item.menuId, node);
    }

    const tree: MenuTreeNode[] = [];
    for (const item of menuItems) {
      if (item.parentId === null || item.parentId === undefined) {
        tree.push(map.get(item.menuId)!);
      } else {
        const parent = map.get(item.parentId);
        if (parent) {
          parent.children.push(map.get(item.menuId)!);
        }
      }
    }

    return tree;
  }

  prepareDragDrop(nodes: MenuTreeNode[]) {
    for (const node of nodes) {
      if (node.menuId) {
        this.dropTargetMenuIds.push(node.menuId);
      }
      this.nodeLookup[node.menuId] = node;
      if (node.children) {
        this.prepareDragDrop(node.children);
      }
    }
  }

  dragMoved(event: any) {
    const e = this.document.elementFromPoint(event.pointerPosition.x, event.pointerPosition.y);
    if (!e) {
      this.clearDragInfo();
      return;
    }
    const hoveredItem = e.classList.contains('node-item') ? e : e.closest('.node-item');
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
  }

  showDragInfo() {
    this.clearDragInfo();
    if (this.dropActionTodo) {
      const element = this.document.getElementById('node-' + this.dropActionTodo.targetId);
      if (element) {
        element.classList.add('drop-' + this.dropActionTodo.action);
      }
    }
  }

  clearDragInfo(dropped = false) {
    if (dropped) {
      this.dropActionTodo = null;
    }
    const elements = this.document.querySelectorAll(
      '.drop-before, .drop-after, .drop-inside',
    );
    for (const element of elements) {
      element.classList.remove('drop-before', 'drop-after', 'drop-inside');
    }
  }

  saveMenu() {
    this.menuService.saveMenu(this.flattenMenu(this.nodes)).subscribe({
      next: () => {
        this.toastService.showSuccess('Menu đã được lưu thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Menu lưu thất bại', 'Lỗi');
      },
    });
  }

  flattenMenu(menu: any[]): any[] {
    const flatMenu: any[] = [];

    function traverse(items: any[]) {
      for (const item of items) {
        flatMenu.push({ ...item, children: undefined });
        if (item.children?.length) {
          traverse(item.children);
        }
      }
    }

    traverse(menu);
    return flatMenu;
  }

  openModal(data?: MenuTreeNode, action?: string): void {
    const dialogRef = this.dialog.open(SidebarMenuDialogComponent, {
      data: { data, action },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe((res: boolean) => {
      this.dialog.closeAll();
      if (res) {
        this.getMenu();
      }
    });
  }

  onView(data?: MenuTreeNode) {
    this.openModal(data, Action.VIEW);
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
        this.toastService.showSuccess('Xóa thành công', 'Thành công');
      },
      error: () => {
        this.dialog.closeAll();
        this.toastService.showError('Xóa thất bại', 'Lỗi');
      },
    });
  }

  openConfirmDelete(data: MenuItem) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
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
