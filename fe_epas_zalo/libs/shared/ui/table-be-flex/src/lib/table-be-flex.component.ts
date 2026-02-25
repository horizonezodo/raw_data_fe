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
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { Columns, OptionTable } from '@mfe/service-common';
import { SelectionModel } from '@angular/cdk/collections';
import { debounceTime, Subject } from 'rxjs';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { ButtonFlexComponent } from 'button-flex';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  CommonModule,
  DatePipe,
  DecimalPipe,
  NgIf,
  NgStyle,
  NgSwitch,
  NgSwitchCase,
  NgSwitchDefault,
} from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { BtnComponent } from 'btn';

@Component({
  selector: ' table-be-flex',
  templateUrl: './table-be-flex.component.html',
  styleUrls: ['./table-be-flex.component.scss'],
  imports: [
    CommonModule,
    MatSelectModule,
    MatIconModule,
    ButtonFlexComponent,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgIf,
    NgStyle,
    NgSwitch,
    NgSwitchCase,
    DecimalPipe,
    DatePipe,
    NgSwitchDefault,
    MatPaginatorModule,
    MatProgressBarModule,
    RouterLink,
    MatMenuModule,
    BtnComponent,
  ],
  standalone: true,
})
export class TableBeFlexComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() data: any[] = [];
  @Input() columns: Columns[] = [];
  @Input() options: OptionTable;
  @Input() title = '';
  @Input() textAdd: string;
  @Input() subtitle = '';
  @Input() isLoading = true;
  @Input() totalItems = 0;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions = [5, 10, 25, 100];
  @Input() statisticsList: { label: string; value: number }[] = [];
  @Output() pageChange = new EventEmitter<PageEvent>();
  @Output() addClick = new EventEmitter<boolean>();
  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() syncData = new EventEmitter<boolean>();
  @Output() deleteAll = new EventEmitter<any>();
  @Output() searchItems = new EventEmitter<string>();
  private searchSubject: Subject<string> = new Subject();
  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>();
  selection = new SelectionModel<TableBeFlexComponent>(false, []);
  @Output() selectionChange = new EventEmitter<any>();

  @ViewChild(MatPaginator) matPaginator!: MatPaginator;
  @ViewChild(MatSort) matSort!: MatSort;
  @Input() addText: string = 'Thêm mới';
  @Input() asyncText: string = 'Đồng bộ';
  @Input() deleteAllText: string = 'Xóa';
  @Input() iconAdd: string = 'add';
  @Input() iconDelete: string = 'delete';
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();
  value: string = '';

  constructor() {
    this.searchSubject.pipe(debounceTime(1000)).subscribe((search) => {
      this.searchItems.emit(search);
    });
  }

  ngOnInit(): void {
    this.dataSource.data = this.data;
    this.selection = new SelectionModel<TableBeFlexComponent>(true, []);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.isLoading) {
      this.dataSource.data = this.data;
    }

    if (changes['totalItems'] && this.matPaginator) {
      this.matPaginator.length = this.totalItems;
      this.dataSource.paginator = this.matPaginator;
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.matPaginator;
    this.dataSource.sort = this.matSort;
  }

  onRowClick(rowData: any) {
    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
      return;
    }
    this.rowClick.emit({ rowData });
  }

  onRowDoubleClick(rowData: any) {
    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
      return;
    }
    this.rowClick.emit({ rowData });
  }

  exportExcel() {
    this.downloadExcel.emit(true);
  }

  syncDataClick() {
    this.syncData.emit(true);
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.data.forEach((row) => this.selection.select(row));
  }

  selectOne(row: any) {
    this.selection.clear();
    this.selection.select(row);
    this.selectionChange.emit(row);
  }

  search(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchSubject.next(filterValue);
  }

  clearInput() {
    this.value = '';
    this.searchSubject.next(this.value);
  }

  getColumnNames(): string[] {
    let columnNames: string[] = this.columns.map((col) => col.name);
    columnNames.unshift('stt');
    if (this.options.action) {
      columnNames.push('action');
    }
    if (this.options.actionDropdown) {
      columnNames.push('actionDropdown');
    }
    if (this.options.selectOne || this.options.selectAll) {
      columnNames.unshift('select');
    }
    return columnNames;
  }

  ngAdd() {
    this.addClick.emit(true);
  }

  ngDeleteAll(rows: any, length: number) {
    const obj = {
      rows: rows,
      length: length,
    };
    this.deleteAll.emit(obj);
  }

  onPageChange(event: any) {
    this.pageChange.emit(event);
  }

  formatDateString(dateString: string): string {
    if (!dateString || dateString.length !== 8) return dateString;

    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);

    return `${day}/${month}/${year}`;
  }
}
