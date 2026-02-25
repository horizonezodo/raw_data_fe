import { Component, Input, OnInit } from '@angular/core';
import {
  MenuItem,
  MenuTreeNode,
  ToastService,
  TodoItemFlatNode,
} from '@mfe/service-common';
import { FlatTreeControl } from '@angular/cdk/tree';
import {
  MatTreeFlatDataSource,
  MatTreeFlattener,
  MatTreeModule,
} from '@angular/material/tree';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ButtonFlexComponent } from 'button-flex';
import { MatDialogModule } from '@angular/material/dialog';
import { UserMenuService } from 'admin/data-access';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'lib-user-menu',
  templateUrl: './user-menu.component.html',
  styleUrls: ['./user-menu.component.scss'],
  imports: [
    MatTreeModule,
    FormsModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    ButtonFlexComponent,
    MatDialogModule,
    CommonModule,
  ],
  standalone: true,
})
export class UserMenuComponent implements OnInit {
  @Input() id: any;
  @Input() action: string;
  isView = false;
  selectedMenuIds: string[] = [];
  flatNodeMap = new Map<TodoItemFlatNode, MenuTreeNode>();

  nestedNodeMap = new Map<MenuTreeNode, TodoItemFlatNode>();

  treeControl: FlatTreeControl<TodoItemFlatNode>;

  treeFlattener: MatTreeFlattener<MenuTreeNode, TodoItemFlatNode>;

  dataSource: MatTreeFlatDataSource<MenuTreeNode, TodoItemFlatNode>;

  constructor(
    private userMenuService: UserMenuService,
    private location: Location,
    private toastService: ToastService
  ) {
    this.treeFlattener = new MatTreeFlattener(
      this.transformer,
      this.getLevel,
      this.isExpandable,
      this.getChildren
    );
    this.treeControl = new FlatTreeControl<TodoItemFlatNode>(
      this.getLevel,
      this.isExpandable
    );
    this.dataSource = new MatTreeFlatDataSource(
      this.treeControl,
      this.treeFlattener
    );
  }

  ngOnInit() {
    this.getMenuByChecked();
    this.updateSelectedMenuIds();
    if (this.action === 'view') {
      this.isView = true;
      console.log('isView', this.isView);
    }
  }

  getMenuByChecked() {
    if (this.id) {
      this.userMenuService.getMenuByUserChecked(this.id).subscribe({
        next: (res) => {
          const sortedData = res.data.sort(
            (a: any, b: any) => a.sortNumber - b.sortNumber
          );
          this.dataSource.data = this.buildTree(sortedData);
          console.log("this.dataSource.data", this.dataSource.data);
        },
        error: (err) => {
          console.error('Lỗi load menu:', err);
        },
      });
    }
  }

  private buildTree(menuItems: MenuTreeNode[]): MenuTreeNode[] {
    const map = new Map<string, MenuTreeNode>();

    menuItems.forEach((item) => {
      map.set(item.menuId, {
        ...item,
        children: [],
      });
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

  getLevel = (node: TodoItemFlatNode) => node.level;

  isExpandable = (node: TodoItemFlatNode) => node.expandable;

  getChildren = (node: MenuTreeNode): MenuTreeNode[] =>
    node.children ? node.children : [];

  hasChild = (_: number, _nodeData: TodoItemFlatNode) => _nodeData.expandable;

  transformer = (node: MenuTreeNode, level: number) => {
    const existingNode = this.nestedNodeMap.get(node);
    const flatNode =
      existingNode && existingNode.title === node.menuName
        ? existingNode
        : new TodoItemFlatNode();
    flatNode.title = node.menuName;
    flatNode.level = level;
    flatNode.menuId = node.menuId;
    flatNode.isChecked = node.isChecked;
    flatNode.expandable = !!node.children?.length;
    flatNode.parentId = node.parentId;
    this.flatNodeMap.set(flatNode, node);
    this.nestedNodeMap.set(node, flatNode);
    return flatNode;
  };

  onChangeCheckBox(node: TodoItemFlatNode): void {
    node.isChecked = !node.isChecked;
    // const parentId = node.parentId;
    //
    // if (parentId) {
    //   const parentNode = this.findNodeById(parentId);
    //   console.log("parentNode", parentNode);
    //   if (parentNode) {
    //     parentNode.isChecked = true;
    //     this.dataSource.data = [...this.dataSource.data];
    //   }
    //
    // }
    this.updateSelectedMenuIds();
  }

  // findNodeById(id: any): any {
  //   return this.dataSource.data.find(node => node.id === id);
  // }

  updateSelectedMenuIds(): void {
    if (
      Array.isArray(this.treeControl.dataNodes) &&
      this.treeControl.dataNodes.length > 0
    ) {
      this.selectedMenuIds = this.treeControl.dataNodes
        .filter((node) => node.isChecked)
        .map((node) => node.menuId);
    } else {
      this.selectedMenuIds = [];
    }
  }

  grantMenu() {
    if (this.id) {
      this.userMenuService
        .grantMenuByUser(this.selectedMenuIds, this.id)
        .subscribe({
          next: () => {
            this.toastService.showSuccess(
              'Cấp quyền menu thành công',
              'Success'
            );
          },
          error: (err) => {
            this.toastService.showError('Cấp quyền menu  thất bại', 'Errors');
            console.error(err);
          },
        });
    }
  }

  onBack() {
    this.location.back();
  }
}
