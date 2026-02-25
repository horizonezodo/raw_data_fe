import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { UsersDetailsComponent } from '../users-details.component';
import { MenuTreeNodeComponent, MenuTreeSelectNode } from '@epas/core';
import { ComCfgMenuDTO } from '@/interfaces/menu-sidebar.model';

@Component({
  selector: 'app-user-menu',
  imports: [CommonModule, MenuTreeNodeComponent],
  templateUrl: './user-menu.component.html',
  styleUrls: ['./user-menu.component.scss'],
})
export class UserMenuComponent implements OnInit {
  @Input() userId!: string;
  @Input() isView!: boolean;
  @Input() isAdd!: boolean;
  @Input() isEdit!: boolean;
  @Input() MenuForm!: FormGroup;
  @Input() data!: ComCfgMenuDTO[];
  selectedMenuIds: string[] = [];
  isSidebarOpen = true;
  nodes: MenuTreeSelectNode[] = [];
  checkedMap: { [key: string]: boolean } = {};
  menuTreeData: MenuTreeSelectNode[] = [];
  menuTreeSelectionData: any;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<UsersDetailsComponent>);

  ngOnInit() {
    this.loadMenuData();
  }

  loadMenuData() {
    this.menuTreeData = this.data.map((item: any) => this.buildMenuTreeNode(item));
    this.setDefaultChecked(this.menuTreeData);
    this.cdr.detectChanges();
  }

  buildMenuTreeNode(item: any, parentKey = ''): any {
    const uniqueKey = parentKey ? `${parentKey}:${item.menuId}` : item.menuId;

    return {
      name: item.menuName,
      code: item.menuId,
      expanded: false,
      uniqueKey: uniqueKey,
      children: (item.subMenu || []).map((child: any) => this.buildMenuTreeNode(child, uniqueKey)),
    };
  }

  setDefaultChecked(nodes: MenuTreeSelectNode[]) {
    for (const node of nodes) {
      const uniqueKey = node.uniqueKey;
      if (
        uniqueKey &&
        this.MenuForm.get('menuIds')?.value.includes(node.code)
      ) {
        this.checkedMap[uniqueKey] = true;
      }
      if (node.children?.length) {
        this.setDefaultChecked(node.children);
      }
    }
  }

  onSelectionChange() {
    const selected = this.getCheckedNodes(this.menuTreeData);
    this.menuTreeSelectionData = this.transformSelectedNodes(selected);
    this.selectedMenuIds = selected.map((node) => node.code);
    this.MenuForm.get('menuIds')?.setValue(this.selectedMenuIds);
  }

  getCheckedNodes(nodes: MenuTreeSelectNode[]): MenuTreeSelectNode[] {
    const result: MenuTreeSelectNode[] = [];

    for (const node of nodes) {
      const uniqueKey = node.uniqueKey;
      if (uniqueKey && this.checkedMap[uniqueKey]) {
        result.push(node);
      }
      if (node.children?.length) {
        result.push(...this.getCheckedNodes(node.children));
      }
    }

    return result;
  }
  transformSelectedNodes(
    nodes: MenuTreeSelectNode[],
  ): { reportType: string; listGroupCode: string[] }[] {
    const result: { [key: string]: string[] } = {};

    for (const node of nodes) {
      const parts = node.uniqueKey.split(':');
      if (parts.length === 1) {
        if (!result[node.code]) {
          result[node.code] = [];
        }
      } else if (parts.length === 2) {
        const parentCode = parts[0];
        if (!result[parentCode]) {
          result[parentCode] = [];
        }
        result[parentCode].push(node.code);
      }
    }

    return Object.entries(result).map(([reportType, listGroupCode]) => ({
      reportType,
      listGroupCode,
    }));
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }
}
