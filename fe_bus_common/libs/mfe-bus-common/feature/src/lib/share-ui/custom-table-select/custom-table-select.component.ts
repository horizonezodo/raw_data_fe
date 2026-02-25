import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BtnComponent } from 'bus-common/btn';
import { SortDirection, TableAction, TableColumn, TableConfig } from 'bus-common/table-select';
@Component({
  selector: 'lib-custom-table-select',
  templateUrl: './custom-table-select.component.html',
  styleUrls: ['./custom-table-select.component.scss'],
  standalone: true,
  imports: [CommonModule, BtnComponent, FormsModule, MatIconModule],
})

export class CustomTableSelectComponent<T extends Record<string, any>> {
  private _data: T[] = [];
  private filteredCache: T[] = [];
  private originalData: T[] = [];

  @Input() set data(value: T[]) {
    this._data = value;
    this.originalData = [...value];
    this.filteredCache = [];
  }
  get data(): T[] {
    return this._data;
  }

  @Input() columns: TableColumn[] = [];
  @Input() config: TableConfig = {};
  @Input() actions: TableAction[] = [];
  @Output() selectedItemsChange = new EventEmitter<T[]>();
  @Output() searchItems = new EventEmitter<string>();

  searchText = '';
  selection = new Set<string>();
  currentSortColumn: string | null = null;
  sortDirection: { [key: string]: SortDirection } = {};

  ngOnInit() {
    this.config = { showIndex: true, showSearch: true, title: '', ...this.config };
  }

  removeAccents(str: string): string {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  getKey(item: any): string {
    const keyColumn = this.columns.find(col => col.primaryKey)?.key;
    return keyColumn ? item?.[keyColumn] ?? '' : '';
  }

  toggleSelection(item: T) {
    const key = this.getKey(item);
    if (!key) return;
    this.selection.has(key) ? this.selection.delete(key) : this.selection.add(key);
    this.emitSelectedItems();
  }

  masterToggle() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.filteredData.forEach(item => this.selection.add(this.getKey(item)));
    }
    this.emitSelectedItems();
  }

  emitSelectedItems() {
    this.selectedItemsChange.emit(this.getSelectedItems());
  }

  onSearchChange(value: string) {
    this.searchItems.emit(value);
  }

  isAllSelected(): boolean {
    return this.filteredData.length > 0 && this.filteredData.every(item => this.selection.has(this.getKey(item)));
  }

  isRowSelected(item: T): boolean {
    return this.selection.has(this.getKey(item));
  }

  get filteredData(): T[] {
    if (!this.config.showSearch || !this.searchText.trim()) {
      this.filteredCache = [];
      return this.data;
    }

    const lowerSearchText = this.removeAccents(this.searchText);

    return this.data.filter(item =>
      this.columns.some(col => {
        const cellValue = this.removeAccents(String(item[col.key] ?? ''));
        return cellValue.includes(lowerSearchText);
      })
    );
  }

  sortTable(columnKey: string) {
    const currentDirection = this.sortDirection[columnKey] ?? SortDirection.NONE;

    if (currentDirection === SortDirection.NONE) {
      this.sortDirection[columnKey] = SortDirection.ASC;
    } else if (currentDirection === SortDirection.ASC) {
      this.sortDirection[columnKey] = SortDirection.DESC;
    } else {
      this.sortDirection[columnKey] = SortDirection.NONE;
      this.currentSortColumn = null;
      this._data = [...this.originalData]; // Reset về dữ liệu ban đầu
      return;
    }

    this.currentSortColumn = columnKey;
    const direction = this.sortDirection[columnKey] === SortDirection.ASC ? 1 : -1;
    this._data = [...this._data].sort((a, b) => {
      const aValue = this.removeAccents(String(a[columnKey] ?? ''));
      const bValue = this.removeAccents(String(b[columnKey] ?? ''));
      return aValue > bValue ? direction : aValue < bValue ? -direction : 0;
    });
  }

  getSortIcon(columnKey: string): string {
    if (this.currentSortColumn !== columnKey || this.sortDirection[columnKey] === SortDirection.NONE) {
      return 'fa-sort';
    }
    return this.sortDirection[columnKey] === SortDirection.ASC ? 'fa-sort-up' : 'fa-sort-down';
  }

  getSelectedItems(): T[] {
    return this.filteredData.filter(item => this.selection.has(this.getKey(item)));
  }

  trackByColumn(index: number, col: TableColumn): string {
    return col.key;
  }

  trackByRow = (index: number, row: any): string => {
    return this.getKey(row);
  };

  trackByAction(index: number, action: TableAction): string {
    return action.label;
  }
}