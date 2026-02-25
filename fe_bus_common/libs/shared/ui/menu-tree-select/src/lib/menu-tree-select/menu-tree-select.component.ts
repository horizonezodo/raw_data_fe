import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MenuTreeSelection, MenuTreeSelectNode } from '../../model/menu-tree-select.model';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MenuTreeNodeComponent } from './menu-tree-node/menu-tree-node.component';

@Component({
  selector: 'lib-menu-tree-select',
  standalone: true,
  imports: [CommonModule, MatCheckboxModule, MatIconModule, MatButtonModule, MenuTreeNodeComponent],
  templateUrl: './menu-tree-select.component.html',
  styleUrls: ['./menu-tree-select.component.scss']
})
export class MenuTreeSelectComponent implements OnInit, OnChanges {
  @Input() treeData: MenuTreeSelectNode[] = [];
  @Input() initializeAllChecked = true;
  @Output() selectionChange = new EventEmitter<MenuTreeSelection[]>();

  checkedMap: { [key: string]: boolean } = {};

  ngOnInit(): void {
    this.treeData.forEach((node) => {
      node.expanded = true;
    });
    if (this.initializeAllChecked) {
      this.selectAll();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['treeData']) {
      this.treeData = this.assignUniqueKeys(this.treeData);
    }
  }

  onCheckChanged() {
    this.emitSelectionChange();
  }

  emitSelectionChange() {
    const selected: MenuTreeSelection[] = [];

    const collect = (node: MenuTreeSelectNode) => {
      const selectedChildren: string[] = [];

      node.children?.forEach((child) => {
        if (this.checkedMap[child.uniqueKey!]) {
          selectedChildren.push(child.code);
        }
        if (child.children) collect(child);
      });

      if (selectedChildren.length > 0) {
        selected.push({
          code: node.code,
          key: node.uniqueKey,
          selectedChildCodes: selectedChildren,
          parentCode: null
        });
      }
    };

    this.treeData.forEach(collect);
    console.log(selected);
    this.selectionChange.emit(selected);
  }


  public selectAll() {
    const checkAll = (node: MenuTreeSelectNode) => {
      this.checkedMap[node.code] = true;
      node.children?.forEach(checkAll);
    };
    this.treeData.forEach(checkAll);
    this.emitSelectionChange();
  }

  public clearAll() {
    this.checkedMap = {};
    this.emitSelectionChange();
  }

  assignUniqueKeys(nodes: MenuTreeSelectNode[] | undefined, parentPath: string = ''): MenuTreeSelectNode[] {
    if (!Array.isArray(nodes)) return [];

    return nodes.map(node => {
      const currentPath = parentPath ? `${parentPath}-${node.code}` : node.code;
      console.log(currentPath);
      const newNode: MenuTreeSelectNode = {
        ...node,
        uniqueKey: currentPath,
        children: node.children ? this.assignUniqueKeys(node.children, currentPath) : undefined,
      };
      return newNode;
    });
  }

}

