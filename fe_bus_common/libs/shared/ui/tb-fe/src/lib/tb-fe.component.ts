import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BtnComponent } from 'btn';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  HeaderButtonConfig,
  SearchChangedEvent,
  TbfeConfig,
} from '../model/tb-fe.model';
import { SelectionModel } from '@angular/cdk/collections';
import { debounceTime, Subject } from 'rxjs';
import { ColumnsTbbeConfig } from 'tb-be';

// Custom data source that handles sorting on full dataset and pagination
class PaginatedTableDataSource<T> extends MatTableDataSource<T> {
  private _allData: T[] = [];
  private _pageIndex: number = 0;
  private _pageSize: number = 10;

  set allData(data: T[]) {
    this._allData = data;
    this.updateDisplayedData();
  }

  get allData(): T[] {
    return this._allData;
  }

  set pageIndex(index: number) {
    this._pageIndex = index;
    this.updateDisplayedData();
  }

  set pageSize(size: number) {
    this._pageSize = size;
    this.updateDisplayedData();
  }

  private updateDisplayedData(): void {
    const startIndex = this._pageIndex * this._pageSize;
    const endIndex = startIndex + this._pageSize;

    // Apply sorting to full dataset first, then paginate
    const sortedData = this.getSortedData(this._allData);
    this.data = sortedData.slice(startIndex, endIndex);
  }

  private getSortedData(data: T[]): T[] {
    if (!this.sort) {
      return data;
    }

    const { active, direction } = this.sort;
    if (!active || direction === '') {
      return data;
    }

    return data.sort((a, b) => {
      const aValue = this.getPropertyValue(a, active);
      const bValue = this.getPropertyValue(b, active);

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();

      if (direction === 'asc') {
        return aStr < bStr ? -1 : aStr > bStr ? 1 : 0;
      } else {
        return aStr > bStr ? -1 : aStr < bStr ? 1 : 0;
      }
    });
  }

  private getPropertyValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Override connect to ensure sorting works
  override connect(): any {
    this.updateDisplayedData();
    return super.connect();
  }
}

@Component({
  selector: 'lib-tb-fe',
  standalone: true,
  imports: [
    CommonModule,
    BtnComponent,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    ReactiveFormsModule,
    FormsModule,
  ],
  templateUrl: './tb-fe.component.html',
  styleUrls: ['./tb-fe.component.scss'],
})
export class TbFeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() dataTable: any[] = [];
  @Input() set tbConfig(value: TbfeConfig) {
    const defaultConfig: TbfeConfig = {
      select: false,
      sort: true,
      paginator: true,
      downloadExcel: true,
      viewColumn: true,
      search: true,
      stt: true,
      emitOnSortChange: false,
      selectedOne: false,
      showHeader: true,
      showTotalRecord: true,
    };
    this._tbConfig = { ...defaultConfig, ...value };
  }

  @Input() columns: ColumnsTbfeConfig[] = [];
  @Input() actions: ActionTbfeConfig[] = [];
  @Input() isLoading: boolean = true;
  @Input() headerButtons: HeaderButtonConfig[] = [];
  @Input() preSelectedField: string = '';
  @Input() length: number;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 100];
  @Input() customHeightTable: string = 'default-height';
  @Input() clearSelected: boolean = false;

  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() selectedChange = new EventEmitter<any[]>();
  @Output() columnsChanged = new EventEmitter<string[]>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() sortChanged = new EventEmitter<{
    active: string;
    direction: string;
  }>();
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();
  @Output() headerButtonClick = new EventEmitter<{ key: string; data?: any }>();

  @ViewChild(MatSort) matSort!: MatSort;

  dataSource = new PaginatedTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);
  displayedColumns: string[] = [];
  private currentSearchTerm: string = '';
  Math = Math;
  private searchSubject = new Subject<string>();
  get tbConfig(): TbfeConfig {
    return this._tbConfig;
  }
  private _tbConfig: TbfeConfig;

  // Thêm biến để lưu toàn bộ dữ liệu
  private allData: any[] = [];
  value: string = '';

  // Get current page data for display
  get currentPageData(): any[] {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.dataSource.data.slice(startIndex, endIndex);
  }

  ngOnInit(): void {
    this.initializeData();
    this.initializeSelection();

    // Thiết lập tìm kiếm với debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe((searchTerm) => {
      this.currentSearchTerm = searchTerm.trim().toLowerCase();
      this.pageIndex = 0;
      this.filterAndPaginate();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataTable'] && this.dataTable) {
      this.initializeData();
      if (
        this.dataTable.length > 0 &&
        !this.pageSizeOptions.includes(this.dataTable.length)
      ) {
        this.pageSizeOptions = [
          ...this.pageSizeOptions,
          this.dataTable.length,
        ].sort((a, b) => a - b);
        this.initializeSelection();
      }
    }
    if (changes['columns'] && this.columns) {
      this.updateDisplayedColumns();
    }
    if (changes['clearSelected'] && changes['clearSelected'].currentValue) {
      this.selection.clear();
    }
  }

  ngAfterViewInit(): void {
    // Connect sort to data source after view is initialized
    this.dataSource.sort = this.matSort;

    // Subscribe to sort changes
    if (this.matSort) {
      this.matSort.sortChange.subscribe(() => {
        this.handleSortChange();
      });
    }
  }

  private handleSortChange(): void {
    if (this.tbConfig.emitOnSortChange) {
      this.emitDataChange();
    } else {
      // Apply sorting locally - custom data source handles this automatically
      (this.dataSource as PaginatedTableDataSource<any>).allData = (
        this.dataSource as PaginatedTableDataSource<any>
      ).allData;
    }

    // Emit sort change event
    if (this.matSort) {
      this.sortChanged.emit({
        active: this.matSort.active,
        direction: this.matSort.direction,
      });
    }
  }

  private initializeData(): void {
    // Lưu trữ toàn bộ dữ liệu
    this.allData = [...this.dataTable];
    this.length = this.allData.length;

    // Set data to custom data source
    (this.dataSource as PaginatedTableDataSource<any>).allData = this.allData;
    (this.dataSource as PaginatedTableDataSource<any>).pageIndex =
      this.pageIndex;
    (this.dataSource as PaginatedTableDataSource<any>).pageSize = this.pageSize;

    // Áp dụng phân trang
    this.filterAndPaginate();
  }

  filterAndPaginate(): void {
    let filteredData = [...this.allData];

    // Áp dụng tìm kiếm nếu có
    if (this.currentSearchTerm) {
      filteredData = this.allData.filter((item) =>
        Object.values(item).some(
          (val) =>
            val && val.toString().toLowerCase().includes(this.currentSearchTerm)
        )
      );
    }

    // Tính toán số lượng tổng
    this.length = filteredData.length;

    // Update custom data source with filtered data
    (this.dataSource as PaginatedTableDataSource<any>).allData = filteredData;
    (this.dataSource as PaginatedTableDataSource<any>).pageIndex =
      this.pageIndex;
    (this.dataSource as PaginatedTableDataSource<any>).pageSize = this.pageSize;

    // Ensure sort is connected
    if (this.matSort && !this.dataSource.sort) {
      this.dataSource.sort = this.matSort;
    }
  }

  // onViewAll(): void {
  //   this.pageSize = this.length;
  //   this.filterAndPaginate();
  // }

  onPageIndexChange(newIndex: number): void {
    this.pageIndex = newIndex;
    this.filterAndPaginate();
  }

  // onPageSizeChangeWithModel(newSize: number): void {
  //   this.pageSize = newSize;
  //   this.pageIndex = 0; // Reset về trang đầu khi đổi page size
  //   this.filterAndPaginate();
  // }

  search(event: any): void {
    const searchTerm = event.target.value;
    this.searchSubject.next(searchTerm);
  }

  private initializeSelection(): void {
    if (this.preSelectedField && Array.isArray(this.dataTable)) {
      const preselectedRows = this.dataTable.filter(
        (row) => row[this.preSelectedField]
      );
      preselectedRows.forEach((row) => this.selection.select(row));

      this.selectedChange.emit(this.selection.selected);
    }
  }

  updateDisplayedColumns(): void {
    const columns = [];
    if (this.tbConfig.select) columns.push('select');
    if (this.tbConfig.stt !== false) columns.push('stt');
    // Chỉ thêm các cột đang được chọn hoặc tất cả nếu chưa chọn
    columns.push(...this.columns.map((col) => col.key));
    if (this.actions.length > 0) columns.push('action');
    this.displayedColumns = columns;
    this.columnsChanged.emit(this.displayedColumns);
  }

  isColumnDisplayed(columnKey: string): boolean {
    return this.displayedColumns.includes(columnKey);
  }

  toggleColumn(columnKey: string): void {
    const fixedColumns = ['select', 'stt', 'action'].filter((col) =>
      this.getColumnNames().includes(col)
    );
    let dynamicColumns = this.displayedColumns.filter(
      (key) => !fixedColumns.includes(key)
    );

    if (this.isColumnDisplayed(columnKey)) {
      // Xóa cột nếu đang hiển thị
      dynamicColumns = dynamicColumns.filter((key) => key !== columnKey);
    } else {
      // Thêm cột nếu chưa hiển thị
      dynamicColumns.push(columnKey);
    }

    // Cập nhật displayedColumns, giữ thứ tự cố định
    this.displayedColumns = [
      ...fixedColumns.filter((col) => col !== 'action'),
      ...dynamicColumns,
      ...(fixedColumns.includes('action') ? ['action'] : []),
    ];

    // Cập nhật bảng - use custom data source
    this.dataSource = new PaginatedTableDataSource<any>();
    this.dataSource.data = this.dataSource.data;
    // Ensure sort connection is maintained
    if (this.matSort) {
      this.dataSource.sort = this.matSort;
    }
    // this.emitDataChange();
    this.columnsChanged.emit(this.displayedColumns);
  }

  getColumnNames(): string[] {
    return this.displayedColumns;
  }

  getActionIcon(action: ActionTbfeConfig): string {
    switch (action.type) {
      case 'add':
        return 'add';
      case 'view':
        return 'visibility';
      case 'edit':
        return 'edit';
      case 'delete':
        return 'delete';
      case 'custom':
      default:
        return action.icon || '';
    }
  }

  onRowClick(rowData: any) {
    this.rowClick.emit(rowData);
  }

  onRowDoubleClick(rowData: any) {
    this.rowDoubleClick.emit(rowData);
  }

  handleCellClick(rowData: any, column: ColumnsTbfeConfig, event: Event): void {
    if (column.onClick) {
      event.stopPropagation();
      column.onClick(rowData);
    }
  }

  getActionClass(action: ActionTbfeConfig): string {
    switch (action.type) {
      case 'add':
        return 'action-add';
      case 'view':
        return 'action-view';
      case 'edit':
        return 'action-edit';
      case 'delete':
        return 'action-delete';
      case 'custom':
      default:
        return 'action-custom';
    }
  }

  emitSelectedChange(): void {
    this.selectedChange.emit(this.selection.selected);
  }

  exportExcel(): void {
    this.downloadExcel.emit(true);
  }

  isAllSelected(): boolean {
    if (this.tbConfig.selectedOne) return false;
    const numSelected = this.selection.selected.length;
    const numRows =
      this.dataSource.filteredData.length || this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    if (this.tbConfig.selectedOne) return;
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      (this.dataSource.filteredData.length
        ? this.dataSource.filteredData
        : this.dataSource.data
      ).forEach((row: any) => this.selection.select(row));
    }
    this.emitSelectedChange();
  }

  toggleRowSelection(row: any): void {
    if (this.tbConfig.selectedOne) {
      this.selection.clear();
    }

    this.selection.toggle(row);

    this.emitSelectedChange();
  }

  clearInput(): void {
    this.value = '';
    this.searchSubject.next('');
  }

  emitDataChange(): void {
    this.searchChanged.emit({
      searchTerm: this.currentSearchTerm,
      paginator: {
        pageIndex: this.pageIndex || 0,
        pageSize: this.pageSize || this.dataSource.data.length,
      },
      sort: {
        active: this.matSort?.active || '',
        direction: this.matSort?.direction || '',
      },
    });
  }

  // onPageIndexChange(pageIndex: number) {
  //   this.pageIndex = pageIndex;
  //   this.filterAndPaginate();
  // }

  onPageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    this.pageSize = parseInt(value, 10);
    this.pageIndex = 0;

    this.filterAndPaginate();
  }

  onViewAll() {
    if (this.length === 0) return;
    this.pageSize = this.length;
    this.filterAndPaginate();
  }

  totalPages(): number {
    return Math.ceil(this.dataTable.length / this.pageSize);
  }

  onPageSizeChangeWithModel(newPageSize: number) {
    this.pageSize = newPageSize;
    this.pageIndex = 0;
    this.filterAndPaginate();
  }

  // ========== HEADER BUTTONS METHODS ==========

  /**
   * Handle header button click
   */
  onHeaderButtonClick(button: HeaderButtonConfig, event?: any): void {
    if (button.onClick && typeof button.onClick === 'function') {
      button.onClick(event);
    }
    this.headerButtonClick.emit({
      key: button.key,
      data: {
        selectedItems: this.selection.selected,
        allData: this.dataSource.data,
        event: event,
      },
    });
  }

  /**
   * Check if button should be visible
   */
  isButtonVisible(button: HeaderButtonConfig): boolean {
    return button.visible !== false;
  }

  /**
   * Check if button should be disabled
   */
  isButtonDisabled(button: HeaderButtonConfig): boolean {
    return button.disabled === true;
  }

  /**
   * Get visible header buttons
   */
  getVisibleHeaderButtons(): HeaderButtonConfig[] {
    return this.headerButtons.filter((button) => this.isButtonVisible(button));
  }

  /**
   * Find header button by key
   */
  getHeaderButton(key: string): HeaderButtonConfig | undefined {
    return this.headerButtons.find((button) => button.key === key);
  }

  /**
   * Update header button properties
   */
  updateHeaderButton(key: string, updates: Partial<HeaderButtonConfig>): void {
    const button = this.getHeaderButton(key);
    if (button) {
      Object.assign(button, updates);
    }
  }

  /**
   * Set header button disabled state
   */
  setHeaderButtonDisabled(key: string, disabled: boolean): void {
    this.updateHeaderButton(key, { disabled });
  }

  /**
   * Set header button visibility
   */
  setHeaderButtonVisible(key: string, visible: boolean): void {
    this.updateHeaderButton(key, { visible });
  }

  /**
   * Get header button count
   */
  getHeaderButtonCount(): number {
    return this.getVisibleHeaderButtons().length;
  }

  /**
   * Check if any header buttons exist
   */
  hasHeaderButtons(): boolean {
    return this.getHeaderButtonCount() > 0;
  }

  /**
   * Set sort state programmatically
   */
  setSort(active: string, direction: 'asc' | 'desc' | ''): void {
    if (this.matSort) {
      this.matSort.active = active;
      this.matSort.direction = direction;
      this.matSort.sortChange.emit();
    }
  }

  /**
   * Clear sort state
   */
  clearSort(): void {
    if (this.matSort) {
      this.matSort.active = '';
      this.matSort.direction = '';
      this.matSort.sortChange.emit();
    }
  }

  getHighlightClass(value: any, column: any): string {
    if (!column.highlight || !column.highlightMap) return '';
    return column.highlightMap[value] || '';
  }

  formatDateTimeString(dateString: string, formatType: string) {
    if (!dateString) {
      return '';
    }
    if (formatType != '') {
      const day = dateString.substring(0, 2);
      const month = dateString.substring(3, 5);
      const year = dateString.substring(6, 10);
      const hour = dateString.substring(11, 13);
      const minute = dateString.substring(14, 16);
      const second = dateString.substring(17, 19);
      return `${day}-${month}-${year} </br> ${hour}:${minute}:${second}`;
    }
    const year = dateString.substring(0, 4);
    const month = dateString.substring(5, 7);
    const day = dateString.substring(8, 10);
    const hour = dateString.substring(11, 13);
    const minute = dateString.substring(14, 16);
    const second = dateString.substring(17, 19);
    return `${year}-${month}-${day} </br> ${hour}:${minute}:${second}`;
  }

  handleLinkClick(rowData: any, column: ColumnsTbbeConfig, event: Event): void {
    if (column.onClick) {
      event.stopPropagation();
      column.onClick(rowData);
    }
  }
}
