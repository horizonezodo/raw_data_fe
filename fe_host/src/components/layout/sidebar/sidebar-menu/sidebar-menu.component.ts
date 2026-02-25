import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, Subscription } from 'rxjs';
import { MenuItem, MenuTreeNode } from '../../../../models';
import { MenuSidebarService, SidebarService } from '../../../../services';
import { ToastService } from '@epas/core';

@Component({
  selector: 'app-sidebar-menu',
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  templateUrl: './sidebar-menu.component.html',
  styleUrl: './sidebar-menu.component.scss',
  standalone: true
})
export class SidebarMenuComponent implements OnInit, OnDestroy {
  nodes: MenuTreeNode[] = [];
  expandedMenus = new Set<string>();
  savedExpandedMenus = new Set<string>();
  isSidebarOpen = true;
  private readonly subscriptions = new Subscription();
  private activeFullPath = '';

  router = inject(Router);
  cdr = inject(ChangeDetectorRef);
  menuSidebarService = inject(MenuSidebarService);
  sidebarService = inject(SidebarService);
  toastService = inject(ToastService);

  ngOnInit(): void {
    this.getMenu();
    this.setInitialActivePath();
    this.subscribeToRouteChanges();
    this.subscribeSidebarState();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  getMenu() {
    this.menuSidebarService.getMenuByUser().subscribe({
      next: (res) => {
        const data = [...res.data];
        data.sort((a, b) => a.sortNumber - b.sortNumber);

        this.nodes = this.buildTree(data);
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải menu', 'Lỗi');
      }
    });
  }

  private buildTree(menunodes: MenuItem[]): MenuTreeNode[] {
    const map = new Map<string, MenuTreeNode>();

    for (const item of menunodes) {
      const node: MenuTreeNode = {
        ...item,
        isChecked: false,
        parentId: item.parentId,
        children: []
      };
      map.set(item.menuId, node);
    }

    const tree: MenuTreeNode[] = [];
    for (const item of menunodes) {
      const node = map.get(item.menuId);
      if (node) {
        if (item.parentId === null || item.parentId === undefined) {
          tree.push(node);
        } else {
          const parent = map.get(item.parentId);
          parent?.children?.push(node);
        }
      }
    }

    return tree;
  }

  onMenuClick(node: MenuTreeNode, event?: Event): void {
    this.handleMenuEvent(event);

    if (this.shouldOpenSidebar()) {
      return;
    }

    if (this.hasChildren(node)) {
      this.toggleMenu(node.menuId);
      return;
    }

    this.navigateMenu(node);
  }
  private handleMenuEvent(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
  }
  private shouldOpenSidebar(): boolean {
    if (!this.isSidebarOpen) {
      this.sidebarService.open();
      return true;
    }
    return false;
  }
  private hasChildren(node: MenuTreeNode): boolean {
    return !!node.children?.length;
  }
  private navigateMenu(node: MenuTreeNode): void {
    if (!node.menuUrl) {
      return;
    }

    const { path, queryParams } = this.parseMenuUrl(node.menuUrl);
    this.navigate(path, queryParams);
  }

  private parseMenuUrl(menuUrl: string): {
    path: string;
    queryParams: Record<string, string>;
  } {
    let path = menuUrl;
    const queryParams: Record<string, string> = {};

    if (menuUrl.includes('?')) {
      const [pathPart, queryString] = menuUrl.split('?');
      path = pathPart;

      if (queryString) {
        const params = new URLSearchParams(queryString);
        for (const [key, value] of params.entries()) {
          queryParams[key] = value;
        }
      }
    }

    if (path && !path.startsWith('/')) {
      path = '/' + path;
    }

    return { path, queryParams };
  }

  private navigate(
    path: string,
    queryParams: Record<string, string>
  ): void {
    if (Object.keys(queryParams).length > 0) {
      this.router.navigate([path], { queryParams });
    } else {
      this.router.navigate([path]);
    }
  }


  toggleMenu(menuId: string) {
    if (this.expandedMenus.has(menuId)) {
      // Đóng menu hiện tại và tất cả menu con
      this.closeMenuAndChildren(menuId);
    } else {
      // Tìm menu node để lấy parentId
      const menuNode = this.findMenuNode(menuId);
      if (menuNode) {
        // Đóng các menu cùng cấp (cùng parentId) trước, trừ menu hiện tại
        this.closeSiblingMenus(menuNode.parentId, menuId);
        // Mở menu mới
        this.expandedMenus.add(menuId);
      }
    }
  }

  private findMenuNode(menuId: string, nodes: MenuTreeNode[] = this.nodes): MenuTreeNode | null {
    for (const node of nodes) {
      if (node.menuId === menuId) {
        return node;
      }
      if (node.children?.length) {
        const found = this.findMenuNode(menuId, node.children);
        if (found) return found;
      }
    }
    return null;
  }

  private closeSiblingMenus(parentId: string | null | undefined, excludeMenuId?: string): void {
    // Tìm tất cả menu cùng cấp (cùng parentId) và đóng chúng, trừ menu đang mở
    const siblingsToClose = new Set<string>();

    const findSiblings = (nodes: MenuTreeNode[], targetParentId: string | null | undefined) => {
      for (const node of nodes) {
        // Chỉ lấy menu cùng cấp (cùng parentId), không lấy menu con
        if (node.parentId === targetParentId && node.menuId !== excludeMenuId) {
          siblingsToClose.add(node.menuId);
        }
        if (node.children?.length) {
          findSiblings(node.children, targetParentId);
        }
      }
    };

    findSiblings(this.nodes, parentId);

    // Đóng tất cả sibling menus (không đóng menu cha)
    for (const id of siblingsToClose) {
      this.closeMenuAndChildren(id);
    }
  }

  private closeMenuAndChildren(menuId: string): void {
    // Đóng menu và tất cả menu con
    this.expandedMenus.delete(menuId);
    const menuNode = this.findMenuNode(menuId);
    if (menuNode?.children?.length) {
      for (const child of menuNode.children) {
        this.closeMenuAndChildren(child.menuId);
      }
    }
  }

  subscribeSidebarState(): void {
    const sub = this.sidebarService.getIsOpen().subscribe((isOpen) => {
      const wasOpen = this.isSidebarOpen;
      this.isSidebarOpen = isOpen;

      if (!isOpen && wasOpen) {
        // Lưu trạng thái expanded menus trước khi sidebar collapse
        this.savedExpandedMenus = new Set(this.expandedMenus);
        // Đóng tất cả menu khi sidebar collapse
        this.expandedMenus.clear();
      } else if (isOpen && !wasOpen) {
        // Khôi phục lại trạng thái expanded menus khi sidebar mở lại
        this.expandedMenus = new Set(this.savedExpandedMenus);
        // Trigger change detection để render lại UI
        this.cdr.detectChanges();
      }
    });
    this.subscriptions.add(sub);
  }

  isExpanded(menuId: string): boolean {
    return this.expandedMenus.has(menuId);
  }

  isNodeActive(node: MenuTreeNode): boolean {
    return this.isNodeActiveByUrl(node);
  }

  hasActiveDescendant(node: MenuTreeNode): boolean {
    if (!node.children?.length) {
      return false;
    }
    return node.children.some((child) => this.isNodeActiveByUrl(child) || this.hasActiveDescendant(child));
  }

  private isNodeActiveByUrl(node: MenuTreeNode): boolean {
    if (!node.menuUrl || node.children?.length) {
      return false;
    }
    const normalizedMenuUrl = this.normalizeMenuUrl(node.menuUrl);
    return normalizedMenuUrl === this.getCurrentFullPath();
  }

  private getCurrentFullPath(): string {
    return this.activeFullPath || this.normalizeMenuUrl(this.router.url);
  }

  private normalizeMenuUrl(menuUrl: string): string {
    if (!menuUrl) {
      return '';
    }
    const [pathPart, queryString] = menuUrl.split('?');
    const normalizedPath = this.ensureLeadingSlash(pathPart);
    return queryString ? `${normalizedPath}?${queryString}` : normalizedPath;
  }

  private ensureLeadingSlash(path: string): string {
    if (!path) {
      return '';
    }
    return path.startsWith('/') ? path : '/' + path;
  }

  private subscribeToRouteChanges(): void {
    const sub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.activeFullPath = this.normalizeMenuUrl(event.urlAfterRedirects);
        this.cdr.detectChanges();
      });
    this.subscriptions.add(sub);
  }

  private setInitialActivePath(): void {
    this.activeFullPath = this.normalizeMenuUrl(this.router.url);
  }
}
