import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';
import { InfUserDto } from '@/interfaces/monitor-task.interface';

@Component({
  selector: 'app-list-user',
  templateUrl: './list-user.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    MatExpansionModule,
    TbFeComponent,
    RouterModule,
  ],
})
export class ListUserComponent implements OnChanges, OnInit {
  readonly title = 'Danh sách user';
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  pageSizes = [5, 10, 25, 100];
  isLoading = false;
  originnalData: InfUserDto[] = [];
  selectedRows: InfUserDto[] = [];
  isClearSelected = false;
  @Input() dataTable: InfUserDto[] = [];
  @Input() lstUser: InfUserDto[] = [];
  @Input() isMoveRight = false;
  @Output() moveRight: EventEmitter<any> = new EventEmitter();

  tbConfig: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: true,
    add: false,
    selectedOne: true,
    showHeader: false,
    showTotalRecord: false,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'username', label: 'Mã người dùng' },
    { key: 'lastName', label: 'Tên người dùng' },
  ];
  private readonly cd = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.originnalData = [...this.dataTable];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isMoveRight'] && this.selectedRows.length > 0) {
      const selectedRows = this.selectedRows;

      const lstUserId = selectedRows?.map((item) => item.id);
      if (lstUserId?.length === 0) return;
      this.dataTable = this.dataTable.filter((user) => !lstUserId.includes(user.id));
      this.originnalData = [...this.dataTable];
      this.selectedRows = [];
      this.isClearSelected = true;
      this.moveRight.emit(selectedRows);
      this.cd.detectChanges();
      this.isClearSelected = false;
    }

    if (changes['lstUser']) {
      setTimeout(() => {}, 0);
      this.dataTable = this.dataTable.concat(changes['lstUser'].currentValue);
      this.originnalData = [...this.dataTable];
      this.cd.detectChanges();
    }

    if (changes['dataTable'] && this.dataTable.length === 0) {
      this.originnalData = [...this.dataTable];
    }
  }

  search(event: any): void {
    let filtered = this.originnalData;

    // 1. Lọc theo từ khóa
    if (event) {
      const keyword = event.target.value.toLowerCase();

      filtered = filtered.filter(
        (item) =>
          item.username.toLowerCase().includes(keyword) ||
          item.lastName.toString().includes(keyword),
      );
    }

    // 3. Phân trang
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;

    this.dataTable = filtered.slice(start, end);
    this.cd.detectChanges();
  }

  selectedChange(event: any[]) {
    this.selectedRows = event;
  }
}
