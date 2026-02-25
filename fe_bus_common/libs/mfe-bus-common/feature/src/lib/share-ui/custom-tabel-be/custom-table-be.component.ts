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
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { Columns, OptionTable } from '@mfe/service-common';
import { SelectionModel } from '@angular/cdk/collections';
import { debounceTime, Subject } from 'rxjs';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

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
import { MatTooltipModule } from '@angular/material/tooltip';
import {ButtonFlexComponent} from "button-flex";

@Component({
  selector: 'lib-custom-table-be',
  templateUrl: './custom-table-be.component.html',
  styleUrls: ['./custom-table-be.component.scss'],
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
    MatTooltipModule,
  ],
  standalone: true,
})
export class CustomTableBeComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() data: any[] = [];
  @Input() columns: Columns[] = [];
  @Input() options: OptionTable;
  @Input() textAdd: string;
  @Input() title = '';
  @Input() isLoading = true;
  @Input() totalItems = 0;
  @Input() pageSize: number = 10;
  @Input() pageIndex: number = 0;
  @Input() pageSizeOptions = [5, 10, 25, 100];
  @Input() selectPageIndex: number;
  @Input() selectPageSize: number;
  @Output() pageChange: EventEmitter<any> = new EventEmitter();
  @Output() addClick = new EventEmitter<boolean>();
  @Output() downloadExcel = new EventEmitter<boolean>();
  @Output() deleteAll = new EventEmitter<any>();
  @Output() searchItems = new EventEmitter<string>();
  @Output() rowClick = new EventEmitter<any>();
  @Output() rowDoubleClick = new EventEmitter<any>();
  @Output() rowSeleted = new EventEmitter<any>();
  private searchSubject: Subject<string> = new Subject();
  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>();
  selection = new SelectionModel<CustomTableBeComponent>(false, []);

  @ViewChild(MatPaginator) matPaginator!: MatPaginator;
  @ViewChild(MatSort) matSort!: MatSort;
  value: string = '';
  displayedColumns!: string[];
  viewColumns: Columns[] = [];

  constructor() {
    this.searchSubject.pipe(debounceTime(1000)).subscribe((search) => {
      this.searchItems.emit(search);
    });
  }

  ngOnInit(): void {
    this.dataSource.data = this.data;
    this.selection = new SelectionModel<CustomTableBeComponent>(true, []);
    this.viewColumns = this.columns;
    const visibleColumns = this.columns.filter((c) => c.visible !== false);
    this.displayedColumns = visibleColumns.map((c) => c.name);
    this.columns = visibleColumns;
    if (this.options?.selectAll) {
      this.displayedColumns.unshift('select');
    }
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

  exportExcel() {
    this.downloadExcel.emit(true);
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
    this.rowSeleted.emit({ row });
  }

  search(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchSubject.next(filterValue);
  }

  clearInput() {
    this.value = '';
    this.searchSubject.next(this.value);
  }

  onRowClick(rowData: any) {
    console.log('Row clicked - table-be:');
    const linkColumn = this.columns.find(col => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
      return
    }
    this.rowClick.emit({ rowData });
  }

  onRowDoubleClick(rowData: any) {

    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
      return;
    }
    this.rowDoubleClick.emit(rowData);
  }

  isIndicatorActive(row: any): boolean {
    return this.options.indicatorKey ? !!row[this.options.indicatorKey] : false;
  }

  getColumnNames(): string[] {
    let columnNames: string[] = this.columns.map((col) => col.name);
    columnNames.unshift('stt');
    if (this.options.showIndicator) {
      columnNames.unshift('indicator');
    }
    if (this.options.action) {
      columnNames.push('action');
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

  ngModelChangeColums(names: string[]) {
    this.displayedColumns = names;
    const filteredColumns = this.viewColumns.filter((col) =>
      names.includes(col.name)
    );
    this.columns = [...filteredColumns];
    if (this.options?.selectAll)
      (this.displayedColumns || []).unshift('select');
  }
}
