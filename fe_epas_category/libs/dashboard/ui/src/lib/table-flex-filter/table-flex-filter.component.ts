import {AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild} from '@angular/core';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {SelectionModel} from '@angular/cdk/collections';
import {Columns, Options, OptionTable} from '@mfe/service-common';
import {MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ButtonFlexComponent} from 'button-flex';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {CommonModule, DatePipe, DecimalPipe, NgIf, NgSwitch, NgSwitchCase} from '@angular/common';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {MatOptionModule} from "@angular/material/core";
import {MatSelectModule} from "@angular/material/select";


@Component({
  selector: 'table-flex-filter',
  templateUrl: './table-flex-filter.component.html',
  styleUrls: ['./table-flex-filter.component.scss'],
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
    MatOptionModule,
    MatSelectModule,
    ReactiveFormsModule
  ],
  standalone: true
})
export class TableFlexFilterComponent implements OnInit, OnChanges, AfterViewInit {

  @Input() data: any[] = [];
  @Input() columns: Columns[] = [];
  @Input() options: OptionTable;
  @Input() title = '';
  @Input() isLoading = true;
  @Input() pageSizeOptions = [5, 10, 25, 100];
  @Output() addClick = new EventEmitter<boolean>();
  @Output() downloadExcel = new EventEmitter<boolean>()
  @Output() deleteAll = new EventEmitter<any>()
  value: string = '';
  @Input() addText: string = 'Thêm mới';
  @Input() deleteAllText: string = 'Xóa';

  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<TableFlexFilterComponent>(false, []);

  @ViewChild(MatPaginator) matPaginator!: MatPaginator;
  @ViewChild(MatSort) matSort!: MatSort;
  @Input() filters: Options[] = [];
  @Output() selectChanged = new EventEmitter<string>();
  selected = new FormControl('');

  constructor() {
    this.selected.valueChanges.subscribe((value) => {
      if (value) {
        this.selectChanged.emit(value)
      }
    });
  }

  ngOnChanges() {
    if (!this.isLoading) {
      this.dataSource.data = this.data;
    }
    if (this.filters.length > 0 && !this.selected.value) {
      this.selected.setValue(this.filters[0].value);
    }

  }


  ngOnInit(): void {
    if (!this.isLoading) {
      this.dataSource.data = this.data;
    }
    this.selection = new SelectionModel<TableFlexFilterComponent>(true, []);

  }


  ngAfterViewInit(): void {
    if (this.options.sort) {
      this.dataSource.sort = this.matSort;
    }
    if (this.options.paginator) {
      this.dataSource.paginator = this.matPaginator;
    }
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
    }
    this.deleteAll.emit(obj);
  }


  getSelectedRows(): any[] {
    return this.selection.selected;
  }


}
