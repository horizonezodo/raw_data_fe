import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '../model/tree-dynamic';

@Component({
  selector: 'lib-tree-dynamic',
  standalone: true,
  imports: [
    CommonModule,
    MatTreeModule,
    MatIconModule,
    MatCheckboxModule,
    MatButtonModule,
    FormsModule,
  ],
  templateUrl: './tree-dynamic.component.html',
  styleUrls: ['./tree-dynamic.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class TreeDynamicComponent {
  // Dữ liệu cây
  @Input() treeData: TreeNode[] = [];

  @Input()
  set menuTreeData(value: TreeNode[]) {
    this.treeData = value;
  }

  // Kiểu hiển thị: 'arrow' | 'checkbox'
  @Input() displayType: 'arrow' | 'checkbox' = 'arrow';

  // Node con đang được chọn
  activeChild: TreeNode | null = null;

  // Sự kiện khi click chọn 1 node con
  @Output() childClicked = new EventEmitter<{
    data: TreeNode;
    active: boolean;
  }>();

  // Sự kiện khi toggle checkbox 1 node cha
  @Output() parentSelectionChanged = new EventEmitter<{
    parent: TreeNode;
    selected: boolean;
  }>();

  toggleParent(parent: TreeNode) {
    if (this.displayType === 'arrow') {
      parent.expanded = !parent.expanded;
    } else if (this.displayType === 'checkbox') {
      // Toggle checkbox cấp cha
      parent.selected = !parent.selected;
      // Chọn hoặc bỏ chọn tất cả các node con
      parent.children?.forEach((child) => (child.selected = parent.selected));
      this.parentSelectionChanged.emit({ parent, selected: parent.selected });
    }
  }

  toggleChildSelection(child: TreeNode, parent: TreeNode) {
    child.selected = !child.selected;
    // Cập nhật trạng thái selected của node cha dựa trên các node con
    const allSelected =
      parent.children?.every((child) => child.selected) || false;
    parent.selected = allSelected;
    this.parentSelectionChanged.emit({ parent, selected: parent.selected });
  }

  viewChild(child: TreeNode) {
    // Đánh dấu node con đang được chọn
    const isActive = this.activeChild === child;
    this.activeChild = isActive ? null : child;

    // Phát sự kiện kèm trạng thái active
    this.childClicked.emit({ data: child, active: !isActive });
  }

  handleNodeClick(node: TreeNode) {
    if (
      this.displayType === 'arrow' &&
      node.children &&
      node.children.length > 0
    ) {
      node.expanded = !node.expanded;
    } else {
      this.viewChild(node); // Xử lý như là một leaf node
    }
  }

  hasChildren(node: TreeNode): boolean {
    return Array.isArray(node.children) && node.children.length > 0;
  }
}
