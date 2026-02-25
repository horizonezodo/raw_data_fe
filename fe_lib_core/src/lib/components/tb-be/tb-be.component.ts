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
import { CommonModule, DatePipe, DecimalPipe } from "@angular/common";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { SelectionModel } from "@angular/cdk/collections";
import { debounceTime, Subject } from "rxjs";
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  HeaderButtonConfig,
  HeaderMenuButton,
  SearchChangedEvent,
  TbbeConfig,
  RowEditEvent,
} from "../../interfaces/tb-be.interface";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { BtnComponent } from "../btn/btn.component";

@Component({
  selector: "lib-tb-be",
  templateUrl: "./tb-be.component.html",
  styleUrls: ["./tb-be.component.scss"],
  imports: [
    CommonModule,
    MatIconModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    DecimalPipe,
    DatePipe,
    MatProgressBarModule,
    MatMenuModule,
    BtnComponent,
    MatTooltipModule,
  ],
  standalone: true,
})
export class TbBeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() dataTable: any[] = [];

  @Input() set tbConfig(value: TbbeConfig) {
    const defaultConfig: TbbeConfig = {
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
      rowEdit: false,
      rowActive: false,
      actionDropdown: false,
    };
    this._tbConfig = { ...defaultConfig, ...value };
    this.updateDisplayedColumns();
  }

  get tbConfig(): TbbeConfig {
    return this._tbConfig;
  }

  private _tbConfig!: TbbeConfig;

  @Input() columns: ColumnsTbbeConfig[] = [];
  @Input() actions: ActionTbbeConfig[] = [];
  @Input() isLoading!: boolean;
  @Input() headerButtons: HeaderButtonConfig[] = [];
  @Input() headerMenuButton: HeaderMenuButton[] = [];
  @Input() isMenu!: boolean;
  @Input() preSelectedField!: string;
  @Input() length!: number;
  @Input() pageIndex!: number;
  @Input() pageSize!: number;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 100];
  @Input() customHeightTable!: string;
  @Input() clearSelect!: boolean;

  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() selectedChange = new EventEmitter<any[]>();
  @Output() columnsChanged = new EventEmitter<string[]>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();
  @Output() headerButtonClick = new EventEmitter<{ key: string; data?: any }>();
  @Output() rowEdit = new EventEmitter<RowEditEvent>();

  @ViewChild(MatSort) matSort!: MatSort;

  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);
  displayedColumns: string[] = [];
  viewColumns: string[] = [];
  private currentSearchTerm = "";
  lastSelectedRow: any = null;
  Math = Math;
  value = "";
  editingRows: { [key: string]: { data: any; originalData: any } } = {}; // Thay đổi cấu trúc để lưu cả dữ liệu gốc
  private readonly searchSubject = new Subject<string>();

  /**
   * Lấy label hiển thị cho cột select dựa trên selectOptions (key/value)
   */
  getSelectLabel(row: any, column: ColumnsTbbeConfig): string {
    if (!row || !column) return "";
    const value = row[column.key];
    if (column.selectOptions?.length) {
      const found = column.selectOptions.find((opt) => opt.value === value);
      if (found) {
        return found.label;
      }
    }
    // Fallback: nếu không có options hoặc không match thì trả về giá trị gốc
    return value ?? "";
  }

  ngOnInit(): void {
    // Thêm length vào pageSizeOptions nếu chưa có và loại bỏ duplicates
    if (this.length > 0 && !this.pageSizeOptions.includes(this.length)) {
      this.pageSizeOptions = [...this.pageSizeOptions, this.length].sort(
        (a, b) => a - b
      );
    }

    // Khởi tạo dataSource và displayedColumns
    this.dataSource.data = this.dataTable;
    this.updateDisplayedColumns();

    // Khởi tạo SelectionModel với chế độ đơn hoặc nhiều lựa chọn
    this.selection = new SelectionModel<any>(!this.tbConfig.selectedOne, []);

    // Thiết lập tìm kiếm với debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe((searchTerm) => {
      this.currentSearchTerm = searchTerm.trim().toLowerCase();
      this.pageIndex = 0;
      this.emitDataChange();
    });

    this.initializeSelection();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["clearSelect"]?.currentValue) {
      this.selection.clear();
      this.emitSelectedChange();
    }

    if (changes["dataTable"] && this.dataTable) {
      this.dataSource.data = this.dataTable;
      this.clearEditingRows(); // Clear editing rows khi data thay đổi
      this.selection.clear();
      this.initializeSelection();
    }
    if (changes["columns"] && this.columns) {
      this.updateDisplayedColumns();
      this.viewColumns = this.columns.map((col) => col.key);
    }
    if (changes["length"] && this.length) {
      // Cập nhật pageSizeOptions khi length thay đổi
      if (!this.pageSizeOptions.includes(this.length)) {
        this.pageSizeOptions = [...this.pageSizeOptions, this.length].sort(
          (a, b) => a - b
        );
      }
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.matSort;
    // Cập nhật dữ liệu khi sắp xếp thay đổi, chỉ emit nếu emitOnSortChange là true
    this.matSort.sortChange.subscribe(() => {
      if (this) {
        this.pageIndex = 0; // Đặt pageIndex về 0 khi sắp xếp
      }
      if (this.tbConfig.emitOnSortChange) {
        this.emitDataChange();
      }
    });
  }

  /**
   * Lấy index của row trong dataSource
   */
  private getRowIndex(row: any): number {
    return this.dataSource.data.indexOf(row);
  }

  /**
   * Tạo unique key cho row để sử dụng trong editingRows
   * Luôn sử dụng index trong dataSource
   */
  private getRowKey(row: any): string {
    const index = this.getRowIndex(row);
    if (index !== -1) {
      return `index_${index}`;
    }

    // Fallback: sử dụng JSON string của row (không khuyến khích nhưng an toàn)
    return `hash_${JSON.stringify(row)}`;
  }

  /**
   * Tìm row trong dataSource dựa trên key
   */
  private findRowByKey(key: string): { row: any; index: number } | null {
    if (key.startsWith("index_")) {
      const index = Number.parseInt(key.substring(6), 10);
      if (index >= 0 && index < this.dataSource.data.length) {
        return { row: this.dataSource.data[index], index };
      }
    } else if (key.startsWith("hash_")) {
      // Fallback: tìm row bằng cách so sánh JSON string
      const hash = key.substring(5);
      const index = this.dataSource.data.findIndex(
        (dataRow) => JSON.stringify(dataRow) === hash
      );
      if (index !== -1) {
        return { row: this.dataSource.data[index], index };
      }
    }
    return null;
  }

  /**
   * Validate row trước khi thực hiện edit operations
   */
  private validateRow(row: any): boolean {
    return row && typeof row === "object" && this.getRowIndex(row) !== -1;
  }

  /**
   * Clear tất cả editing rows khi data thay đổi
   */
  private clearEditingRows(): void {
    this.editingRows = {};
  }

  startEdit(row: any): void {
    if (!this.validateRow(row)) {
      console.warn("Invalid row for editing:", row);
      return;
    }

    const rowKey = this.getRowKey(row);
    this.editingRows[rowKey] = {
      data: { ...row }, // Dữ liệu đang edit
      originalData: { ...row }, // Dữ liệu gốc
    };
  }

  saveEdit(row: any): void {
    if (!this.validateRow(row)) {
      console.warn("Invalid row for saving:", row);
      return;
    }

    const rowKey = this.getRowKey(row);
    const editingRowData = this.editingRows[rowKey];
    if (editingRowData) {
      const rowInfo = this.findRowByKey(rowKey);
      if (rowInfo) {
        this.dataSource.data[rowInfo.index] = { ...editingRowData.data }; // Cập nhật dữ liệu
        this.dataSource._updateChangeSubscription(); // Cập nhật dataSource
      }
      delete this.editingRows[rowKey]; // Xóa khỏi danh sách đang edit
      this.rowEdit.emit({
        data: editingRowData.data, // Dữ liệu mới đã save
        type: "save",
        dataTable: this.dataSource.data, // Mảng dữ liệu hiện tại
      });
    }
  }

  cancelEdit(row: any): void {
    if (!this.validateRow(row)) {
      console.warn("Invalid row for canceling:", row);
      return;
    }

    const rowKey = this.getRowKey(row);
    const editingRowData = this.editingRows[rowKey];
    if (editingRowData) {
      delete this.editingRows[rowKey]; // Xóa khỏi danh sách đang edit
      this.rowEdit.emit({
        data: editingRowData.originalData, // Dữ liệu cũ (không thay đổi)
        type: "cancel",
        dataTable: this.dataSource.data, // Mảng dữ liệu hiện tại
      });
    }
  }

  isEditing(row: any): boolean {
    if (!this.validateRow(row)) {
      return false;
    }

    const rowKey = this.getRowKey(row);
    return !!this.editingRows[rowKey];
  }

  getEditingRow(row: any): any {
    if (!this.validateRow(row)) {
      return null;
    }

    const rowKey = this.getRowKey(row);
    return this.editingRows[rowKey]?.data;
  }

  isColumnEditable(column: ColumnsTbbeConfig): boolean {
    return column.editable !== false; // Mặc định là true nếu không set
  }

  private initializeSelection(): void {
    if (this.preSelectedField && Array.isArray(this.dataTable)) {
      const preselectedRows = this.dataTable.filter(
        (row) => row[this.preSelectedField]
      );
      for (const row of preselectedRows) {
        this.selection.select(row);
      }

      this.selectedChange.emit(this.selection.selected);
    }
  }

  updateDisplayedColumns(): void {
    const columns = [];
    if (this.tbConfig.indicatorKey) columns.push("indicator");
    if (this.tbConfig.select) columns.push("select");
    if (this.tbConfig.stt !== false) columns.push("stt");
    // Chỉ thêm các cột đang được chọn hoặc tất cả nếu chưa chọn
    columns.push(...this.columns.map((col) => col.key));
    if (this.actions.length > 0) columns.push("action");
    if (this.tbConfig.rowEdit) columns.push("editAction");
    this.displayedColumns = columns;
    this.columnsChanged.emit(this.displayedColumns);
  }

  isColumnDisplayed(columnKey: string): boolean {
    return this.displayedColumns.includes(columnKey);
  }

  isIndicatorActive(row: any): boolean {
    return this.tbConfig.indicatorKey
      ? !!row[this.tbConfig.indicatorKey]
      : false;
  }

  toggleColumn(columnKey: string): void {
    const fixedColumns = ["select", "stt", "action", "editAction"].filter(
      (col) => this.displayedColumns.includes(col)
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
    dynamicColumns = this.viewColumns.filter((key) =>
      dynamicColumns.includes(key)
    );

    // Cập nhật displayedColumns, giữ thứ tự cố định
    this.displayedColumns = [
      ...fixedColumns.filter((col) => col !== "action" && col !== "editAction"),
      ...dynamicColumns,
      ...(fixedColumns.includes("action") ? ["action"] : []),
      ...(fixedColumns.includes("editAction") ? ["editAction"] : []),
    ];

    // Cập nhật bảng
    this.dataSource = new MatTableDataSource(this.dataSource.data);
    if (this.matSort) this.dataSource.sort = this.matSort;
    this.columnsChanged.emit(this.displayedColumns);
  }

  getColumnNames(): string[] {
    return this.displayedColumns;
  }

  getActionIcon(action: ActionTbbeConfig): string {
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

  onRowClick(rowData: any, domEvent?: Event) {
    this.rowClick.emit(rowData);
    if (domEvent && (domEvent.target as HTMLElement).closest("mat-checkbox")) {
      return;
    }

    this.toggleRowSelection(rowData);
    if (this.tbConfig.rowActive) {
      this.lastSelectedRow = rowData;
    }
  }

  onRowDoubleClick(rowData: any) {
    this.rowDoubleClick.emit(rowData);
  }

  handleLinkClick(rowData: any, column: ColumnsTbbeConfig, event: Event): void {
    if (column.onClick) {
      event.stopPropagation();
      column.onClick(rowData);
    }
  }

  getActionClass(action: ActionTbbeConfig): string {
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
      const rowsToSelect = this.dataSource.filteredData.length
        ? this.dataSource.filteredData
        : this.dataSource.data;
      for (const row of rowsToSelect) {
        this.selection.select(row);
      }
    }
    this.emitSelectedChange();
  }

  toggleRowSelection(row: any): void {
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

  search(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
    this.value = (event.target as HTMLInputElement).value;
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

  onPageIndexChange(pageIndex: number) {
    this.pageIndex = pageIndex;
    this.emitDataChange();
  }

  onPageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    this.pageSize = Number.parseInt(value, 10);
    this.pageIndex = 0;

    this.emitDataChange();
  }

  onViewAll() {
    if (this.length === 0) return;
    this.pageSize = this.length;
    this.pageIndex = 0;
    this.emitDataChange();
  }

  totalPages(): number {
    return Math.ceil(this.length / this.pageSize);
  }

  onPageSizeChangeWithModel(newPageSize: number) {
    this.pageSize = newPageSize;
    this.pageIndex = 0;
    this.emitDataChange();
  }

  // ========== HEADER BUTTONS METHODS ==========

  /**
   * Handle header button click
   */
  onHeaderButtonClick(button: HeaderButtonConfig, event?: any): void {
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

  getHighlightClass(value: any, column: any): string {
    if (!column.highlight || !column.highlightMap) return "";
    return column.highlightMap[value] || "";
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

  preventInvalidNumberChars(e: KeyboardEvent) {
    // chặn dấu -, e (exponent), +, và dấu phẩy
    if (["-", "e", "+", ","].includes(e.key)) {
      e.preventDefault();
    }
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

  /**
   * Tự động điều chỉnh chiều cao textarea theo nội dung
   */
  autoResizeTextarea(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    if (!textarea) return;

    // Đợi một tick để đảm bảo ngModel đã cập nhật
    setTimeout(() => {
      // Reset height để tính toán chính xác
      textarea.style.height = 'auto';

      // Thiết lập chiều cao mới dựa trên scrollHeight
      // Thêm 2px để tránh scrollbar xuất hiện
      textarea.style.height = (textarea.scrollHeight + 2) + 'px';
    }, 0);
  }

  /**
   * Resize textarea sau khi ngModel thay đổi
   */
  resizeTextareaAfterChange(textarea: HTMLTextAreaElement): void {
    if (!textarea) return;

    setTimeout(() => {
      textarea.style.height = 'auto';
      textarea.style.height = (textarea.scrollHeight + 2) + 'px';
    }, 0);
  }
}
