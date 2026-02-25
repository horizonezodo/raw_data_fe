import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SidebarMenuActionComponent } from '../sidebar-menu-action/sidebar-menu-action.component';
import { MatDialog } from '@angular/material/dialog';
import { MenuItem, MenuTreeNode, SidebarMenuService } from '@mfe/service-common';

@Component({
  selector: 'app-management-sub-menu',
  templateUrl: './management-sub-menu.component.html',
  styleUrls: ['./management-sub-menu.component.scss'],
})
export class ManagementSubMenuComponent {
  @Input() node!: MenuTreeNode;
  @Input() treeNode: MenuTreeNode[] = [];
  @Output() checkboxChange = new EventEmitter<MenuTreeNode>();



  constructor(private dialog: MatDialog,
              private menuService: SidebarMenuService) {
  }


  filterByParentId(parentId: string | null): MenuTreeNode[] {
    const newMenuTreeNode = this.treeNode.filter(item => item.parentId === parentId);
    return newMenuTreeNode.sort((a, b) => {
      return a.sortNumber - b.sortNumber
    })
  }


  hasChildren(parentId: string): boolean {
    return this.treeNode.some(item => item.parentId === parentId);
  }


  openActionDialog(event: MouseEvent, item: MenuItem) {
    const target = event.target as HTMLElement
    const rec = target.getBoundingClientRect();
    const dialogRef = this.dialog.open(SidebarMenuActionComponent, {
      width: '145px',
      height: '150px',
      position: {
        top: `${rec.top}px`,
        left: `${rec.right}px`
      },
      data: item
    });

    dialogRef.afterClosed().subscribe((res) => {
      if(res) {
        this.gettreeNode();
      }
    })
  }

  gettreeNode(): void {
    this.menuService.getMenu().subscribe((res) => {
      this.treeNode = res.data;
    });
  }


  onCheckboxChange(node: MenuTreeNode) {
    this.checkboxChange.emit(node);

    const childItems = this.filterByParentId(node.menuId);
    childItems.forEach(child => {
      child.isChecked = node.isChecked || false;
      this.onCheckboxChange(child);
    });
  }


  isIndeterminate(node: MenuTreeNode): boolean {
    const nodes = this.filterByParentId(node.menuId);
    const nodeChecked = nodes.filter(node => node.isChecked);
    return nodeChecked.length > 0 && nodeChecked.length < nodes.length;
  }
}
