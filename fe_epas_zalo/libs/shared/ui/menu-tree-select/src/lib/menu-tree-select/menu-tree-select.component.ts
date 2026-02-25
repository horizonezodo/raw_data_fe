import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatCheckboxChange,
  MatCheckboxModule,
} from '@angular/material/checkbox';
import {
  MenuTreeSelection,
  MenuTreeSelectNode,
} from '../../model/menu-tree-select.model';

@Component({
  selector: 'lib-menu-tree-select',
  standalone: true,
  imports: [CommonModule, MatCheckboxModule],
  templateUrl: './menu-tree-select.component.html',
  styleUrls: ['./menu-tree-select.component.scss'],
})
export class MenuTreeSelectComponent {
  @Input() treeData: MenuTreeSelectNode[] = [];
  @Input() parentKey: string = 'parentCode';
  @Input() childListKey: string = 'listChildCode';

  @Output() selectionChange = new EventEmitter<MenuTreeSelection[]>();

  checkedMap: { [key: string]: boolean } = {};

  // public method, để dùng trong template phải gọi this.getUniqueId(...)
  public getUniqueId = (parentCode: string, childCode: string): string => {
    return `${parentCode}:${childCode}`;
  };

  emitSelectionChange() {
    const result = this.treeData
      .map((parent) => {
        const selectedChildren = parent.children
          .filter(
            (child) =>
              this.checkedMap[
                this.getUniqueId(parent.parentCode, child.childCode)
              ]
          )
          .map((child) => child.childCode);

        if (selectedChildren.length > 0) {
          return {
            [this.parentKey]: parent.parentCode,
            [this.childListKey]: selectedChildren,
          } as unknown as MenuTreeSelection;
        }
        return null;
      })
      .filter((x) => x !== null) as MenuTreeSelection[];

    this.selectionChange.emit(result);
  }

  isParentIndeterminate(parent: MenuTreeSelectNode): boolean {
    const children = parent.children;
    const checkedCount = children.filter(
      (child) =>
        this.checkedMap[this.getUniqueId(parent.parentCode, child.childCode)]
    ).length;
    return checkedCount > 0 && checkedCount < children.length;
  }

  onParentCheck(parent: MenuTreeSelectNode, event: MatCheckboxChange) {
    const checked = event.checked;
    this.checkedMap[parent.parentCode] = checked;
    parent.children.forEach((child) => {
      const uniqueId = this.getUniqueId(parent.parentCode, child.childCode);
      this.checkedMap[uniqueId] = checked;
    });
    this.emitSelectionChange();
  }

  onChildCheck(
    parent: MenuTreeSelectNode,
    child: { childName: string; childCode: string },
    event: MatCheckboxChange
  ) {
    const checked = event.checked;
    const uniqueId = this.getUniqueId(parent.parentCode, child.childCode);
    this.checkedMap[uniqueId] = checked;

    const allChecked = parent.children.every(
      (c) => this.checkedMap[this.getUniqueId(parent.parentCode, c.childCode)]
    );
    this.checkedMap[parent.parentCode] = allChecked;
    this.emitSelectionChange();
  }
}
