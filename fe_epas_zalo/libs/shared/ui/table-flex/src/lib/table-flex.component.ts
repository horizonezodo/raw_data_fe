import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { Columns, OptionTable } from '@mfe/service-common';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ButtonFlexComponent } from 'button-flex';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule, DatePipe, DecimalPipe, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatMenuModule } from '@angular/material/menu';


@Component({
  selector: 'table-flex',
  templateUrl: './table-flex.component.html',
  styleUrls: ['./table-flex.component.scss'],
  imports: [
    CommonModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    ButtonFlexComponent,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgIf,
    DecimalPipe,
    DatePipe,
    NgSwitchCase,
    NgSwitch,
    MatPaginatorModule,
    MatProgressBarModule,
    MatMenuModule
  ],
  standalone: true
})
export class TableFlexComponent implements OnInit, OnChanges, AfterViewInit {

  @Input() data: any[] = [];
  @Input() columns: Columns[] = [];
  @Input() options: OptionTable;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() isLoading = true;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions = [5, 10, 25, 100];
  @Output() rowClick = new EventEmitter<any>();
  @Output() addClick = new EventEmitter<boolean>();
  @Output() downloadExcel = new EventEmitter<boolean>()
  @Output() deleteAll = new EventEmitter<any>()
  value: string = '';
  @Input() addText: string = 'Thêm mới';
  @Input() deleteAllText: string = 'Xóa';
  @Input() subPaginatorTexts: string[] = [];


  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<TableFlexComponent>(false, []);

  @ViewChild(MatPaginator) matPaginator!: MatPaginator;
  @ViewChild(MatSort) matSort!: MatSort;


  constructor() {
  }

  ngOnChanges() {
    if (!this.isLoading) {
      this.dataSource.data = this.data;
    }
  }


  ngOnInit(): void {
    if (!this.isLoading) {
      this.dataSource.data = this.data;
    }
    this.selection = new SelectionModel<TableFlexComponent>(true, []);
  }


  ngAfterViewInit(): void {
    if (this.options.sort) {
      this.dataSource.sort = this.matSort;
    }
    if (this.options.paginator) {
      this.dataSource.paginator = this.matPaginator;
    }
  }

  onRowClick(rowData: any) {
    const linkColumn = this.columns.find((col) => col.type === 'link');
    if (linkColumn?.onClick && typeof linkColumn.onClick === 'function') {
      linkColumn.onClick(rowData);
      return
    }
    this.rowClick.emit({ rowData });
  }
  exportExcel() {
    this.downloadExcel.emit(true)
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;


  }

  masterToggle(): void {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.data.forEach(row => this.selection.select(row));
  }

  search(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  clearInput() {
    this.value = '';
    this.dataSource.filter = '';
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }



  getColumnNames(): string[] {
    let columnNames: string[] = this.columns.map(col => col.name);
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


  selectOne(row: any) {
    this.selection.clear();
    this.selection.select(row);
  }

  ngAdd() {
    this.addClick.emit(true);
  }


  ngDeleteAll(rows: any, length: number) {
    const obj = {
      rows: rows,
      length: length
    };
    this.deleteAll.emit(obj);
    this.selection.clear();
  }


  getSelectedRows(): any[] {
    return this.selection.selected;
  }

  formatDateTimeString(timestamp: string): string {
    const year = timestamp.substring(0, 4);
    const month = timestamp.substring(4, 6);
    const day = timestamp.substring(6, 8);

    if (timestamp.length > 8) {
      const hour = timestamp.substring(8, 10);
      const minute = timestamp.substring(10, 12);
      return `${day}/${month}/${year} ${hour}:${minute}`;
    }

    return `${day}/${month}/${year}`;
  }
}
