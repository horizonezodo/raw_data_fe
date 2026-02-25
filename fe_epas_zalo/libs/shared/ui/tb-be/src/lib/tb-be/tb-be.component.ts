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
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject, debounceTime } from 'rxjs';
import {
  ColumnsTbbeConfig,
  TbbeConfig,
  ActionTbbeConfig,
  SearchChangedEvent,
} from '../../model/tb-be.model';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatMenuModule } from '@angular/material/menu';
import { BtnComponent } from 'btn';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'lib-tb-be',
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
  ],
  standalone: true,
})
export class TbBeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() dataTable: any[] = [];
  @Input() tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    add: false,
    selectedOne: false,
  };
  @Input() columns: ColumnsTbbeConfig[] = [];
  @Input() actions: ActionTbbeConfig[] = [];
  @Input() isLoading: boolean = true;
  @Input() addLabel: string = 'Thêm mới';
  @Input() preselectedField: string = '';
  @Input() length: number = 0;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 100];

  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() onClickAdd = new EventEmitter<boolean>();
  @Output() selectedChange = new EventEmitter<any[]>();
  @Output() columnsChanged = new EventEmitter<string[]>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();

  @ViewChild(MatSort) matSort!: MatSort;

  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);
  displayedColumns: string[] = [];
  private currentSearchTerm: string = '';
  Math = Math;
  private searchSubject = new Subject<string>();

  ngOnInit(): void {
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

  private initializeSelection(): void {
    if (this.preselectedField && Array.isArray(this.dataTable)) {
      const preselectedRows = this.dataTable.filter(
        (row) => row[this.preselectedField]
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
    this.rowClick.emit({ rowData });
    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
    }
  }

  onRowDoubleClick(rowData: any) {
    this.rowDoubleClick.emit({ rowData });
    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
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

  onAdd(): void {
    this.onClickAdd.emit(true);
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
    this.searchSubject.next('');
  }

  search(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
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

  totalPages(): number {
    return Math.ceil(this.length / this.pageSize);
  }

  get filteredPageSizeOptions(): number[] {
    const filtered = this.pageSizeOptions.filter((size) => size <= this.length);
    if (!filtered.includes(this.pageSize)) {
      filtered.push(this.pageSize);
      filtered.sort((a, b) => a - b);
    }
    return filtered;
  }
}
