import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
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
  selector: 'app-user-belong-role',
  templateUrl: './user-belong-role.component.html',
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
export class UserBelongRoleComponent implements OnChanges {
  isLoading = false;
  readonly title = 'Danh sách user thuộc rule';
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  pageSizes = [5, 10, 25, 100];
  dataTable: InfUserDto[] = [];
  selectedRows: InfUserDto[] = [];
  originnalData: InfUserDto[] = [];
  isClearSelected = false;
  @Input() isMoveLeft = false;
  @Input() inputUserDto: InfUserDto[] = [];
  @Input() isAssign = false;
  @Output() assignUsers: EventEmitter<any> = new EventEmitter();
  @Output() moveLeft: EventEmitter<any> = new EventEmitter();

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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isMoveLeft'] && this.selectedRows.length > 0) {
      const selectedRows = this.selectedRows;
      const lstUserId = selectedRows?.map((item) => item.id);
      if (lstUserId.length === 0) return;
      this.dataTable = this.dataTable.filter((user) => !lstUserId.includes(user.id));

      this.originnalData = this.dataTable;
      this.selectedRows = [];
      this.isClearSelected = true;
      this.moveLeft.emit(selectedRows);
      this.isClearSelected = false;
      this.cd.detectChanges();
    }

    if (changes['inputUserDto']) {
      this.dataTable = this.dataTable.concat(this.inputUserDto);
      this.originnalData = [...this.dataTable];
      this.cd.detectChanges();
    }

    if (changes['isAssign']) {
      this.isClearSelected = true;
      this.assignUsers.emit(this.selectedRows);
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
