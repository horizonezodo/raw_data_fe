import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { MatTooltipModule } from "@angular/material/tooltip";
import { Subject } from "rxjs";
import { debounceTime } from "rxjs/operators";
import { NgSelectModule } from "@ng-select/ng-select";
import { SelectionModel } from "@angular/cdk/collections";
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
} from "@angular/cdk/drag-drop";
import { BtnComponent } from "../btn/btn.component";
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  TbfeConfig,
} from "../../interfaces/tb-fe.interface";
import {
  HeaderButtonConfig,
  SearchChangedEvent,
} from "../../interfaces/tb-be.interface";
import { FormatNumberDirective } from "../../directives/format-number.directive";

// Custom data source for pagination
class PaginatedTableDataSource<T> extends MatTableDataSource<T> {
  private _allData: T[] = [];
  private _pageIndex = 0;
  private _pageSize = 10;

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

  get pageIndex(): number {
    return this._pageIndex;
  }

  set pageSize(size: number) {
    this._pageSize = size;
    this.updateDisplayedData();
  }

  get pageSize(): number {
    return this._pageSize;
  }

  private updateDisplayedData(): void {
    const startIndex = this._pageIndex * this._pageSize;
    const endIndex = startIndex + this._pageSize;
    const sortedData = this.getSortedData(this._allData);
    this.data = sortedData.slice(startIndex, endIndex);
  }

  private getSortedData(data: T[]): T[] {
    if (!this.sort?.active || this.sort?.direction === "") {
      return data;
    }

    const sortActive = this.sort.active;
    const sortDirection = this.sort.direction;

    return [...data].sort((a, b) => {
      const aValue = this.getPropertyValue(a, sortActive);
      const bValue = this.getPropertyValue(b, sortActive);

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      const aStr = this.normalizeSortValue(aValue);
      const bStr = this.normalizeSortValue(bValue);
      const aStrLower = aStr.toLowerCase();
      const bStrLower = bStr.toLowerCase();

      if (sortDirection === "asc") {
        if (aStrLower < bStrLower) return -1;
        if (aStrLower > bStrLower) return 1;
        return 0;
      } else {
        if (aStrLower > bStrLower) return -1;
        if (aStrLower < bStrLower) return 1;
        return 0;
      }
    });
  }

  private getPropertyValue(obj: T, path: string): unknown {
    return path.split(".").reduce((current: unknown, key: string) => {
      return (current as Record<string, unknown>)?.[key];
    }, obj);
  }

  private normalizeSortValue(value: unknown): string {
    if (value === null || value === undefined) return "";
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }

    if (typeof value === "object") {
      try {
        return JSON.stringify(value);
      } catch {
        return "";
      }
    }

    return "";
  }
}

@Component({
  selector: "lib-tb-fe",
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
    FormatNumberDirective,
    NgSelectModule,
    DragDropModule,
  ],
  templateUrl: "./tb-fe.component.html",
  styleUrls: ["./tb-fe.component.scss"],
})
export class TbFeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() dataTable: unknown[] = [];
  private _tbConfig!: TbfeConfig;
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
      rowActive: false,
      actionDropdown: false,
    };
    this._tbConfig = { ...defaultConfig, ...value };
  }
  get tbConfig(): TbfeConfig {
    return this._tbConfig;
  }

  @Input() columns: ColumnsTbfeConfig[] = [];
  @Input() actions: ActionTbfeConfig[] = [];
  @Input() isLoading = true;
  @Input() headerButtons: HeaderButtonConfig[] = [];
  @Input() preSelectedField!: string;
  @Input() length!: number;
  @Input() pageIndex = 0;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 100];
  @Input() customHeightTable!: string;
  @Input() clearSelected = false;
  @Input() isDisable = false;

  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() selectedChange = new EventEmitter<unknown[]>();
  @Output() columnsChanged = new EventEmitter<string[]>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() sortChanged = new EventEmitter<{
    active: string;
    direction: string;
  }>();
  @Output() rowClick = new EventEmitter<unknown>();
  @Output() rowDoubleClick = new EventEmitter<unknown>();
  @Output() headerButtonClick = new EventEmitter<{
    key: string;
    data?: unknown;
  }>();
  @Output() buttonInputClicked = new EventEmitter<void>();
  @Output() inputChange = new EventEmitter<void>();
  @Output() changeSelect = new EventEmitter<{
    index: number;
    value: any;
    row: any;
    key?: string;
  }>();
  @Output() rowDrop = new EventEmitter<unknown[]>();

  @ViewChild(MatSort) matSort!: MatSort;

  dataSource = new PaginatedTableDataSource<unknown>();
  selection = new SelectionModel<unknown>(true, []);
  displayedColumns: string[] = [];
  private currentSearchTerm = "";
  Math = Math;
  lastSelectedRow: any = null;
  private readonly searchSubject = new Subject<string>();

  // Thêm biến để lưu toàn bộ dữ liệu
  private allData: unknown[] = [];
  value = "";

  // Get current page data for display
  get currentPageData(): unknown[] {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.dataSource.data.slice(startIndex, endIndex);
  }

  ngOnInit(): void {
    this.initializeData();
    this.initializeSelection();

    // Thiết lập tìm kiếm với debounce
    this.searchSubject
      .pipe(debounceTime(300))
      .subscribe((searchTerm: string) => {
        this.currentSearchTerm = searchTerm.trim().toLowerCase();
        this.pageIndex = 0;
        this.filterAndPaginate();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["dataTable"] && this.dataTable) {
      this.initializeData();
      // Làm mới selection theo dữ liệu mới
      this.selection.clear();
      this.initializeSelection();
      if (
        this.dataTable.length > 0 &&
        !this.pageSizeOptions.includes(this.dataTable.length)
      ) {
        this.pageSizeOptions = [
          ...this.pageSizeOptions,
          this.dataTable.length,
        ].sort((a, b) => a - b);
      }
    }
    if (changes["columns"] && this.columns) {
      this.updateDisplayedColumns();
    }
    if (changes["clearSelected"]?.currentValue) {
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
      const currentAllData = this.dataSource.allData;
      this.dataSource.allData = currentAllData;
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
    this.dataSource.allData = this.allData;
    this.dataSource.pageIndex = this.pageIndex;
    this.dataSource.pageSize = this.pageSize;

    // Áp dụng phân trang
    this.filterAndPaginate();
  }

  filterAndPaginate(): void {
    let filteredData = [...this.allData];

    // Áp dụng tìm kiếm nếu có
    if (this.currentSearchTerm) {
      filteredData = this.allData.filter((item) => {
        if (typeof item === "object" && item !== null) {
          // Chỉ search trong các trường có trong columns
          return this.columns.some((column) => {
            const value = this.getPropertyValue(item, column.key);
            const normalizedValue = this.normalizeSearchValue(value);
            return (
              normalizedValue.toLowerCase().includes(this.currentSearchTerm) ??
              false
            );
          });
        }
        return false;
      });
    }

    // Tính toán số lượng tổng
    this.length = filteredData.length;

    // Update custom data source with filtered data
    this.dataSource.allData = filteredData;
    this.dataSource.pageIndex = this.pageIndex;
    this.dataSource.pageSize = this.pageSize;

    // Ensure sort is connected
    if (this.matSort && !this.dataSource.sort) {
      this.dataSource.sort = this.matSort;
    }
  }

  private getPropertyValue(obj: unknown, path: string): unknown {
    if (!path) return undefined;

    const keys = path.split(".");
    let current: unknown = obj;

    for (const key of keys) {
      if (current === null || current === undefined) {
        return undefined;
      }

      if (typeof current !== "object") {
        return undefined;
      }

      current = (current as Record<string, unknown>)[key];
    }

    return current;
  }

  private normalizeSearchValue(value: unknown): string {
    if (value === null || value === undefined) return "";

    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }

    try {
      return JSON.stringify(value);
    } catch {
      return "";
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

  search(event: Event): void {
    const target = event.target as HTMLInputElement;
    const searchTerm = target.value;
    this.searchSubject.next(searchTerm);
  }

  private initializeSelection(): void {
    if (this.preSelectedField && Array.isArray(this.dataTable)) {
      const preselectedRows = this.dataTable.filter((row) => {
        if (typeof row === "object" && row !== null) {
          const rowObj = row as Record<string, unknown>;
          return rowObj[this.preSelectedField];
        }
        return false;
      });
      for (const row of preselectedRows) {
        this.selection.select(row);
      }

      this.selectedChange.emit(this.selection.selected);
    }
  }

  updateDisplayedColumns(): void {
    const columns = [];
    if (this.tbConfig.dragDrop) columns.push("drag");
    if (this.tbConfig.select) columns.push("select");
    if (this.tbConfig.stt !== false) columns.push("stt");
    // Chỉ thêm các cột đang được chọn hoặc tất cả nếu chưa chọn
    columns.push(...this.columns.map((col) => col.key));
    if (this.actions.length > 0) columns.push("action");
    this.displayedColumns = columns;
    this.columnsChanged.emit(this.displayedColumns);
  }

  isColumnDisplayed(columnKey: string): boolean {
    return this.displayedColumns.includes(columnKey);
  }

  toggleColumn(columnKey: string): void {
    const fixedColumns = ["select", "stt", "action"].filter((col) =>
      this.getColumnNames().includes(col),
    );
    let dynamicColumns = this.displayedColumns.filter(
      (key) => !fixedColumns.includes(key),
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
      ...fixedColumns.filter((col) => col !== "action"),
      ...dynamicColumns,
      ...(fixedColumns.includes("action") ? ["action"] : []),
    ];

    // Cập nhật bảng - use custom data source
    const newDataSource = new PaginatedTableDataSource<unknown>();
    newDataSource.allData = this.allData;
    newDataSource.pageIndex = this.pageIndex;
    newDataSource.pageSize = this.pageSize;
    this.dataSource = newDataSource;
    // Ensure sort connection is maintained
    if (this.matSort) {
      this.dataSource.sort = this.matSort;
    }
    this.columnsChanged.emit(this.displayedColumns);
  }

  getColumnNames(): string[] {
    return this.displayedColumns;
  }

  getActionIcon(action: ActionTbfeConfig): string {
    switch (action.type) {
      case "add":
        return "add";
      case "view":
        return "visibility";
      case "edit":
        return "edit";
      case "delete":
        return "delete";
      case "custom":
      default:
        return action.icon || "";
    }
  }

  /**
   * Xác định xem có hiển thị cột hành động cho từng dòng hay không
   * - Nếu không cấu hình nameFieldShowAction -> luôn hiển thị
   * - Nếu có cấu hình -> chỉ hiển thị khi row[nameFieldShowAction] là true
   */
  isActionVisible(row: any): boolean {
    const field = this.tbConfig.nameFieldShowAction;
    if (!field) {
      return true;
    }
    return !!row[field];
  }

  onRowClick(rowData: any, domEvent?: Event): void {
    this.rowClick.emit(rowData);
    if (domEvent && (domEvent.target as HTMLElement).closest("mat-checkbox")) {
      return;
    }

    this.toggleRowSelection(rowData);
    if (this.tbConfig.rowActive) {
      this.lastSelectedRow = rowData;
    }
  }

  onRowDoubleClick(rowData: unknown): void {
    this.rowDoubleClick.emit(rowData);
  }

  handleCellClick(
    rowData: unknown,
    column: ColumnsTbfeConfig,
    event: Event,
  ): void {
    if (column.onClick) {
      event.stopPropagation();
      column.onClick(rowData);
    }
  }

  getActionClass(action: ActionTbfeConfig): string {
    switch (action.type) {
      case "add":
        return "action-add";
      case "view":
        return "action-view";
      case "edit":
        return "action-edit";
      case "delete":
        return "action-delete";
      case "custom":
      default:
        return "action-custom";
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

    // Chỉ kiểm tra các dòng đang hiển thị trên trang hiện tại
    const currentPageRows = this.dataSource.data || [];
    return (
      currentPageRows.length > 0 &&
      currentPageRows.every((row) => this.selection.isSelected(row))
    );
  }

  masterToggle(): void {
    if (this.tbConfig.selectedOne) return;

    const currentPageRows = this.dataSource.data || [];
    if (this.isAllSelected()) {
      // Bỏ chọn tất cả trên trang hiện tại
      for (const row of currentPageRows) {
        this.selection.deselect(row);
      }
    } else {
      // Chọn tất cả trên trang hiện tại
      for (const row of currentPageRows) {
        this.selection.select(row);
      }
    }

    this.emitSelectedChange();
  }

  toggleRowSelection(row: unknown): void {
    if (this.tbConfig.selectedOne) {
      const isCurrentlySelected = this.selection.isSelected(row);

      // Nếu đang chọn đúng 1 dòng và click lại chính dòng đó -> bỏ chọn hết
      if (isCurrentlySelected && this.selection.selected.length === 1) {
        this.selection.clear();
      } else {
        // Ngược lại: clear hết rồi chọn dòng mới
        this.selection.clear();
        this.selection.select(row);
      }
    } else {
      // Mode multi-select giữ nguyên behavior cũ
      this.selection.toggle(row);
    }

    this.emitSelectedChange();
  }

  clearInput(): void {
    this.value = "";
    this.searchSubject.next("");
  }

  onRowDrop(event: CdkDragDrop<unknown[]>): void {
    // Tính offset theo trang hiện tại
    const offset = this.pageIndex * this.pageSize;
    const prevIndex = offset + event.previousIndex;
    const currIndex = offset + event.currentIndex;

    moveItemInArray(this.allData, prevIndex, currIndex);

    // Cập nhật lại data source
    this.dataSource.allData = this.allData;
    this.dataSource.pageIndex = this.pageIndex;
    this.dataSource.pageSize = this.pageSize;

    this.rowDrop.emit([...this.allData]);
  }

  emitDataChange(): void {
    this.searchChanged.emit({
      searchTerm: this.currentSearchTerm,
      paginator: {
        pageIndex: this.pageIndex || 0,
        pageSize: this.pageSize || this.dataSource.data.length,
      },
      sort: {
        active: this.matSort?.active || "",
        direction: this.matSort?.direction || "",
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

    this.pageSize = Number.parseInt(value, 10);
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
  onHeaderButtonClick(button: HeaderButtonConfig, event?: Event): void {
    if (button.onClick && typeof button.onClick === "function") {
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
  setSort(active: string, direction: "asc" | "desc" | ""): void {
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
      this.matSort.active = "";
      this.matSort.direction = "";
      this.matSort.sortChange.emit();
    }
  }

  getCellDisplayValue(value: unknown, column: ColumnsTbfeConfig, row?: unknown): string {
    if (column.displayFn && typeof column.displayFn === "function") {
      return column.displayFn(value, row ?? {}) ?? "";
    }
    return value === null || value === undefined ? "" : String(value);
  }

  getHighlightClass(value: unknown, column: ColumnsTbfeConfig): string {
    if (!column.highlight || !column.highlightMap) return "";
    const valueKey =
      typeof value === "string" || typeof value === "number"
        ? String(value)
        : "";
    return column.highlightMap[valueKey] || "";
  }

  formatDateTimeString(dateString: string, formatType: string) {
    if (!dateString) {
      return "";
    }
    if (formatType != "") {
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

  formatDateTimeISO(dateString: string, formatType?: string) {
    if (!dateString) {
      return "";
    }

    // Parse ISO 8601 date string (e.g., "2026-01-06T09:27:28.794+07:00")
    const date = new Date(dateString);

    // Check if date is valid
    if (Number.isNaN(date.getTime())) {
      return dateString; // Return original string if invalid
    }

    // Format date components
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    const second = String(date.getSeconds()).padStart(2, "0");

    if (formatType === "dd/MM/yyyy<br>HH:mm:ss") {
      // Format: dd/MM/yyyy<br>HH:mm:ss
      return `${day}/${month}/${year}<br>${hour}:${minute}:${second}`;
    }
    // Format: yyyy-MM-dd<br>HH:mm:ss (default)
    return `${year}-${month}-${day}<br>${hour}:${minute}:${second}`;
  }

  handleLinkClick(
    rowData: unknown,
    column: ColumnsTbfeConfig,
    event: Event,
  ): void {
    this.handleCellClick(rowData, column, event);
  }

  /**
   * Kiểm tra xem customHeightTable có phải là giá trị CSS (px, vh, %, rem, em) hay là class name
   */
  private isCssValue(value: string): boolean {
    if (!value) return false;
    const trimmedValue = value.trim();
    // Kiểm tra nếu có chứa đơn vị CSS (px, vh, vw, %, rem, em) hoặc là calc() hoặc auto
    const cssUnitPattern =
      /^(\d+(\.\d+)?(px|vh|vw|%|rem|em)|calc\(.+\)|auto)$/i;
    return cssUnitPattern.test(trimmedValue);
  }

  /**
   * Trả về class name nếu customHeightTable là class name, ngược lại trả về null
   */
  getCustomHeightClass(): string | null {
    if (!this.customHeightTable) return null;
    return this.isCssValue(this.customHeightTable)
      ? null
      : this.customHeightTable;
  }

  /**
   * Trả về style object nếu customHeightTable là giá trị CSS, ngược lại trả về null
   */
  getCustomHeightStyle(): { height?: string } | null {
    if (!this.customHeightTable) return null;
    return this.isCssValue(this.customHeightTable)
      ? { height: this.customHeightTable }
      : null;
  }

  onSelect(e: Event, row: any, nameCode?: string, index?: number) {
    if (!nameCode || index === undefined) return;

    row[nameCode] = (e.target as HTMLSelectElement).value;

    this.changeSelect.emit({
      index,
      value: row[nameCode],
      row,
    });
  }

  onSelectSearch(selectedOption: any, row: any, key: string, index: number) {
    const value = selectedOption ? selectedOption.value : null;
    row[key] = value;

    this.changeSelect.emit({
      index,
      value,
      row,
      key,
    });
  }

  onSelectChange(value: any, row: any, key: string, index: number): void {
    row[key] = value;
    this.changeSelect.emit({
      index,
      value,
      row,
      key,
    });
  }

  handleClick(row: any) {
    this.buttonInputClicked.emit(row);
  }

  /**
   * Tự động điều chỉnh chiều cao textarea theo nội dung
   */
  autoResizeTextarea(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    if (!textarea) return;

    // Đợi một tick để đảm bảo ngModel đã cập nhật
    setTimeout(() => {
      // Reset height để tính toán chính xác
      textarea.style.height = "auto";

      // Thiết lập chiều cao mới dựa trên scrollHeight
      // Thêm 2px để tránh scrollbar xuất hiện
      textarea.style.height = textarea.scrollHeight + 2 + "px";
    }, 0);
  }

  /**
   * Resize textarea sau khi ngModel thay đổi
   */
  resizeTextareaAfterChange(textarea: HTMLTextAreaElement): void {
    if (!textarea) return;

    setTimeout(() => {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + 2 + "px";
    }, 0);
  }

  changeInput() {
    this.inputChange.emit();
  }
}
