import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import {
  CommonModule,
  DatePipe,
  DecimalPipe,
  NgIf,
  NgSwitch,
  NgSwitchCase,
  NgSwitchDefault,
} from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { debounceTime, Subject } from 'rxjs';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  HeaderButtonConfig,
  SearchChangedEvent,
  TbbeConfig,
} from '../../model/tb-be.model';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { FormGroup, FormsModule, NgForm, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatMenuModule } from '@angular/material/menu';
import { BtnComponent } from 'btn';
import { MatTooltipModule } from '@angular/material/tooltip';
import { dateTimestampProvider } from 'rxjs/internal/scheduler/dateTimestampProvider';
import {
  ToastService,
} from '@mfe/service-common';
@Component({
  selector: 'custom-lib-tb-be',
  templateUrl: './tb-be.component.html',
  styleUrls: ['./tb-be.component.scss'],
  imports: [
    CommonModule,
    MatIconModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgIf,
    NgSwitch,
    NgSwitchCase,
    DecimalPipe,
    DatePipe,
    NgSwitchDefault,
    MatProgressBarModule,
    MatMenuModule,
    BtnComponent,
    MatTooltipModule,
        ReactiveFormsModule,

  ],
  standalone: true,
})
export class CustomTbBeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() dataTable: any[] = [];
  form:FormGroup;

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
    };
    this._tbConfig = { ...defaultConfig, ...value };
  }

  @Input() columns: ColumnsTbbeConfig[] = [];
  @Input() actions: ActionTbbeConfig[] = [];
  @Input() isLoading: boolean = true;
  @Input() headerButtons: HeaderButtonConfig[] = [];
  @Input() preSelectedField: string = '';
  @Input() length: number;
  @Input() pageIndex: number;
  @Input() pageSize: number;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 100];
  @Input() customHeightTable: string = 'default-height';

  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() selectedChange = new EventEmitter<any[]>();
  @Output() columnsChanged = new EventEmitter<string[]>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();
  @Output() headerButtonClick = new EventEmitter<{ key: string; data?: any }>();

  @ViewChild(MatSort) matSort!: MatSort;
  check:boolean;
  @Input() isAddRow:boolean;

  
@Input() isByBalance:boolean;
@Input() isView:boolean;
@Input() interestCode:string;

  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);
  displayedColumns: string[] = [];
  viewColumns: string[] = [];
  private currentSearchTerm: string = '';
  Math = Math;
  value: string = '';
  private searchSubject = new Subject<string>();

  get tbConfig(): TbbeConfig {
    return this._tbConfig;
  }

  private _tbConfig: TbbeConfig;

  constructor(private ts:ToastService){
    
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
    if (changes['dataTable'] && this.dataTable) {
      this.dataSource.data = this.dataTable;
    }
    if (changes['columns'] && this.columns) {
      this.updateDisplayedColumns();
      this.viewColumns = this.columns.map((col) => col.key);
    }
    if (changes['length'] && this.length) {
      // Cập nhật pageSizeOptions khi length thay đổi
      if (!this.pageSizeOptions.includes(this.length)) {
        this.pageSizeOptions = [...this.pageSizeOptions, this.length].sort(
          (a, b) => a - b
        );
      }
    }

    
    if(!this.isByBalance){
      this.dataTable.forEach((item)=>{
        
       if(item.id==null){
         item.amountFrom='',
        item.amountTo=''
       }
      })
    }

    
   
  }
  

  ngAfterViewInit(): void {
    this.dataSource.sort = this.matSort;

    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      const column = this.columns.find((col) => col.key === property);
      const value = item[property];

      if (
        column?.label === 'Hạn mức tối thiểu' ||
        column?.label === 'Hạn mức tối đa' ||
        column?.label === 'Tỷ lệ khấu trừ (%)' ||
        column?.label === 'Tỷ lệ bảo đảm (%)' ||
        column?.label === 'Hệ số rủi ro'||
        column?.label === 'Trọng số'
      ) {
        if (typeof value === 'string') {
          const normalized = value.replace(/\./g, '').replace(',', '.');
          const parsed = parseFloat(normalized);
          return isNaN(parsed) ? 0 : parsed;
        }
      }

      return typeof value === 'string' ? value.toLowerCase() : value;
    };

    this.matSort.sortChange.subscribe(() => {
      this.pageIndex = 0;
      if (this.tbConfig.emitOnSortChange) {
        this.emitDataChange();
      }
    });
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
    if (this.tbConfig.indicatorKey) columns.push('indicator');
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

  isIndicatorActive(row: any): boolean {
    return this.tbConfig.indicatorKey
      ? !!row[this.tbConfig.indicatorKey]
      : false;
  }

  toggleColumn(columnKey: string): void {
    const fixedColumns = ['select', 'stt', 'action'].filter((col) =>
      this.displayedColumns.includes(col)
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
      ...fixedColumns.filter((col) => col !== 'action'),
      ...dynamicColumns,
      ...(fixedColumns.includes('action') ? ['action'] : []),
    ];

    // Cập nhật bảng
    this.dataSource = new MatTableDataSource(this.dataSource.data);
    if (this.matSort) this.dataSource.sort = this.matSort;
    // this.emitDataChange();
    this.columnsChanged.emit(this.displayedColumns);
  }

  getColumnNames(): string[] {
    return this.displayedColumns;
  }

  getActionIcon(action: ActionTbbeConfig): string {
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

  handleLinkClick(rowData: any, column: ColumnsTbbeConfig, event: Event): void {
    if (column.onClick) {
      event.stopPropagation();
      column.onClick(rowData);
    }
  }

  getActionClass(action: ActionTbbeConfig): string {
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
      ).forEach((row) => this.selection.select(row));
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
        active: this.matSort?.active || '',
        direction: this.matSort?.direction || '',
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

    this.pageSize = parseInt(value, 10);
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


  @Output() dataSubmit = new EventEmitter<any[]>();

  onCellChanged(): void {
    this.checkAmount();
   
    this.dataSubmit.emit(this.dataTable);

    // Bạn có thể cập nhật dataSource hoặc emit sự kiện ở đây nếu cần
  }

  @Input() isEdit:boolean;


  @ViewChild('myForm') myForm!: NgForm;
markAllTouchedFlag = false;
@ViewChildren(NgModel) inputs!: QueryList<NgModel>;
isValid(): boolean {
  if (!this.inputs || this.inputs.length === 0) return false;

  this.markAllTouched(); // highlight đỏ

  // kiểm tra tất cả input required và chưa disable
  const hasInvalidRequired = this.inputs.some(input => {
    const control = input.control;
    // nếu control chưa disable và có lỗi required
    return !control.disabled && control.errors?.['required'];
  });

  return !hasInvalidRequired; // true nếu tất cả required đã điền
}



markAllTouched() {
  if (!this.myForm || !this.myForm.controls) return;

  Object.values(this.myForm.controls).forEach(control => {
    if (control) control.markAsTouched({ onlySelf: true });
  });

  this.markAllTouchedFlag = true; // dùng cho highlight css
}


// Chỉ cho phép số >=0 và phím điều hướng
preventInvalidInput(event: KeyboardEvent) {
  const allowedKeys = [
    'Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'
  ];

  // Cho phép các phím điều hướng
  if (allowedKeys.includes(event.key)) return;

  // Chỉ cho phép các chữ số 0-9 và 1 dấu ,
  const input = event.target as HTMLInputElement;
  const currentValue = input.value;

  // Nếu đã có dấu , thì không cho nhập thêm
  if (event.key === ',' && currentValue.includes(',')) {
    event.preventDefault();
    return;
  }

  // Chỉ cho phép số 0-9 hoặc dấu ,
  if (!/[0-9,]/.test(event.key)) {
    event.preventDefault();
  }
}



invalidItem:any
isCheckAmount:boolean=true;
checkAmount(): boolean {

  return this.dataTable.every(item => {
    const fromStr = String(item.amountFrom || '').replace(/\./g, '');
    const toStr = String(item.amountTo || '').replace(/\./g, '');

    const from = Number(fromStr);
    const to = Number(toStr);
    this.invalidItem=item;
   
    if (from > to){
       
      return false
    }
  
    
    return from <= to;
  });
}





unique: any | null = null; // khai báo biến lưu giá trị trùng

checkUnique(): boolean {
  const seen = new Set<string>();
  for (const item of this.dataTable) {
    if (item.amountFrom != null && item.amountTo != null && item.effectiveDate != null) {
      
      // Chuẩn hóa effectiveDate về yyyy-MM-dd
      let dateStr = item.effectiveDate;
      if (dateStr instanceof Date) {
        dateStr = dateStr.toISOString().split('T')[0]; // yyyy-MM-dd
      } else if (typeof dateStr === 'string') {
        dateStr = dateStr.split('T')[0]; // cắt bỏ phần giờ nếu có
      }

      const key = `${item.amountFrom}|${item.amountTo}|${dateStr}`;

      if (seen.has(key)) {
        this.unique = item;
          console.log(this.unique)
        this.check = false;
        return false; // trùng
      }

      seen.add(key);
    }
  }

  this.check = true;
  return true;
}


onNumberInput(value: any, key: string, row: any) {
  if (!value) {
    row[key] = '';
    return;
  }
  

  // Loại bỏ ký tự không phải số và dấu ,
  let clean = value.toString().replace(/[^0-9,]/g, '');

  // Chỉ cho phép 1 dấu ,
  const parts = clean.split(',');
  const intPart = parts[0];
  const decPart = parts[1] || '';

  // Format phần nguyên với dấu .
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  // Ghép lại phần thập phân nếu có
  const formatted = decPart ? `${formattedInt},${decPart}` : formattedInt;

  // Cập nhật input và row (nguyên chuỗi)
  row[key] = formatted;
}

onBlurNumber(key: string, row: any) {
  if (!row[key]) {
    row[key] = null;
    return;
  }

  // Chuyển sang number thật
  const numberValue = parseFloat(row[key].replace(/\./g, '').replace(',', '.'));
  row[key] = isNaN(numberValue) ? null : numberValue;

  // Format VN để hiển thị
  if (row[key] != null) {
    row[key] = row[key].toLocaleString('vi-VN', { minimumFractionDigits: 0 });
  }
}

getDateFormat(): string {
  if (this.isView) {
    return 'dd/MM/yyyy';
  } else if (this.isEdit) {
    return 'yyyy-MM-dd';
  } else {
    return 'yyyy-MM-dd';
  }
}


}
