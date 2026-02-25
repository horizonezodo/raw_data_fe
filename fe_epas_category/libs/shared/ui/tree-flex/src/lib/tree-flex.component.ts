import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
} from '@angular/core';
import { MatTreeModule, MatTreeNestedDataSource } from '@angular/material/tree';
import { NestedTreeControl } from '@angular/cdk/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { SelectionModel } from '@angular/cdk/collections';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'lib-tree-flex',
  standalone: true,
  imports: [CommonModule, MatTreeModule, MatIconModule, MatButtonModule, MatCheckboxModule],
  templateUrl: './tree-flex.component.html',
  styleUrls: ['./tree-flex.component.scss'],
})
export class TreeFlexComponent implements OnInit, OnChanges {
  @Input() data: any[] = [];
  @Input() labelField: string = 'label';
  @Input() childrenField: string = 'children';
  @Input() iconField: string = 'icon';
  @Input() iconExpanded: string = 'expand_more';
  @Input() iconCollapsed: string = 'chevron_right';
  @Input() isCheckbox = false;
  @Input() getLabel: (node: any) => string = (node) =>
    node?.[this.labelField] ?? '';
  @Input() getChildren: (node: any) => any[] = (node) =>
    node?.[this.childrenField] ?? [];
  @Input() getIcon: (node: any) => string = (node) =>
    node?.[this.iconField] ?? '';

  @Output() nodeClick = new EventEmitter<any>();

  selectedNode: any = null;
  treeControl!: NestedTreeControl<any>;
  dataSource = new MatTreeNestedDataSource<any>();

  ngOnInit(): void {
    this.treeControl = new NestedTreeControl<any>((node) =>
      this.getNodeChildren(node)
    );
    this.updateDataSource();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.updateDataSource();
    }
  }

  updateDataSource(): void {
    this.dataSource.data = [...(this.data ?? [])];
  }

  hasChild = (_: number, node: any): boolean => {
    const children = this.getNodeChildren(node);
    return !!children && Array.isArray(children) && children.length > 0;
  };

  getNodeLabel(node: any): string {
    return this.getLabel
      ? this.getLabel(node)
      : node && node[this.labelField] !== undefined
      ? node[this.labelField]
      : '';
  }

  getNodeChildren(node: any): any[] {
    return this.getChildren
      ? this.getChildren(node)
      : node && node[this.childrenField] !== undefined
      ? node[this.childrenField]
      : [];
  }

  nodeHasIcon(node: any): boolean {
    return node && node[this.iconField] !== undefined;
  }

  getNodeIcon(node: any): string {
    return this.getIcon ? this.getIcon(node) : node?.[this.iconField] || '';
  }

  isSelectedNode(node: any): boolean {
    if (!node || !this.selectedNode) return false;
    return JSON.stringify(node) === JSON.stringify(this.selectedNode);
  }

  onNodeClick(node: any): void {
    this.selectedNode = node;
    if (!this.hasChild(0, node)) {
      this.nodeClick.emit(node);
    }
  }

  checklistSelection = new SelectionModel<any>(true /* multiple */);

  toggleNodeSelection(node: any): void {
    this.checklistSelection.toggle(node);
    const descendants = this.treeControl.getDescendants(node);
    this.checklistSelection.isSelected(node)
      ? this.checklistSelection.select(...descendants)
      : this.checklistSelection.deselect(...descendants);
  }

  toggleLeafNodeSelection(node: any): void {
    this.checklistSelection.toggle(node);
  }

  descendantsAllSelected(node: any): boolean {
    const descendants = this.treeControl.getDescendants(node);
    return descendants.every(child => this.checklistSelection.isSelected(child));
  }

  descendantsPartiallySelected(node: any): boolean {
    const descendants = this.treeControl.getDescendants(node);
    const result = descendants.some(child => this.checklistSelection.isSelected(child));
    return result && !this.descendantsAllSelected(node);
  }

}
