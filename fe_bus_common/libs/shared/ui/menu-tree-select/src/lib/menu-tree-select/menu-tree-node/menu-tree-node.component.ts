import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MenuTreeSelectNode } from '../../../model/menu-tree-select.model';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NgForOf, NgIf } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';


@Component({
  selector: 'lib-menu-tree-node',
  templateUrl: './menu-tree-node.component.html',
  standalone: true,
  imports: [
    MatIconModule,
    MatButtonModule,
    NgForOf,
    NgIf,
    MatCheckboxModule
  ],
  styleUrls: ['./menu-tree-node.component.scss']
})
export class MenuTreeNodeComponent implements OnInit {
  @Input() node!: MenuTreeSelectNode;
  @Input() parentKey: string = '';
  @Input() checkedMap!: { [key: string]: boolean };
  @Output() checkChange = new EventEmitter<void>();
  @Input() isRoot = false;

  ngOnInit() {
    // Tạo uniqueKey cho node theo parentKey + code hiện tại, cách nhau dấu ':'
    this.node.uniqueKey = this.parentKey ? this.parentKey + ':' + this.node.code : this.node.code;
    // Khởi tạo expanded mặc định false nếu chưa có
    if (this.node.expanded === undefined) this.node.expanded = false;
    // Khởi tạo checkedMap key với false nếu chưa tồn tại
    if (!(this.node.uniqueKey in this.checkedMap)) {
      this.checkedMap[this.node.uniqueKey] = false;
    }
  }

  toggleExpand() {
    this.node.expanded = !this.node.expanded;
  }

  isChecked(node: MenuTreeSelectNode): boolean {
    if (!node.children || node.children.length === 0) {
      return this.checkedMap[node.uniqueKey!] || false;
    }
    // Khi node có children, checked khi tất cả con checked
    const allChecked = node.children.every(child => this.checkedMap[child.uniqueKey!] === true);
    return allChecked;
  }

  isIndeterminate(node: MenuTreeSelectNode): boolean {
    if (!node.children || node.children.length === 0) return false;
    const someChecked = node.children.some(child => this.checkedMap[child.uniqueKey!] === true || this.isIndeterminate(child));
    const allChecked = node.children.every(child => this.checkedMap[child.uniqueKey!] === true);
    return someChecked && !allChecked;
  }

  onNodeCheck(checked: boolean) {
    this.checkNodeAndChildren(this.node, checked);
    this.checkChange.emit();
  }

  private checkNodeAndChildren(node: MenuTreeSelectNode, checked: boolean) {
    this.checkedMap[node.uniqueKey!] = checked;
    if (node.children && node.children.length) {
      for (const child of node.children) {
        this.checkNodeAndChildren(child, checked);
      }
    }
    this.updateParents(node);
  }

  private updateParents(node: MenuTreeSelectNode) {
    if (!node.uniqueKey) return;
    const parts = node.uniqueKey.split(':');
    if (parts.length <= 1) return; // không có parent

    const parentKeyParts = parts.slice(0, parts.length - 1);
    const parentKey = parentKeyParts.join(':');
  }


}
