import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BtnComponent, TbBeComponent, TbbeConfig, ColumnsTbbeConfig, SearchChangedEvent } from '@epas/core';

export interface BaseSelectOption {
  [key: string]: any;
}

@Component({
  selector: 'app-base-select-dialog',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    BtnComponent,
    TbBeComponent
  ],
  templateUrl: './base-select-dialog.component.html',
})
export class BaseSelectDialogComponent<T extends BaseSelectOption> {
  @Input() headerText: string = '';
  @Input() columns: ColumnsTbbeConfig[] = [];
  @Input() tableData: T[] = [];
  @Input() isLoading: boolean = false;
  @Input() totalItems: number = 0;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() selectedRow?: T;
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();
  @Output() rowClick = new EventEmitter<T>();
  @Output() rowDoubleClick = new EventEmitter<T>();
  @Output() save = new EventEmitter<T>();
  @Output() cancelEvent = new EventEmitter<void>();

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true,
  };

  onSearchChange(event: SearchChangedEvent) {
    this.searchChanged.emit(event);
  }

  onRowClick(row: T) {
    this.rowClick.emit(row);
  }

  onRowDoubleClick(row: T) {
    this.rowDoubleClick.emit(row);
  }

  onSave() {
    this.save.emit(this.selectedRow);
  }

  onCancel() {
    this.cancelEvent.emit();
  }
}
