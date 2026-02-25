import { ComInfLogAudit } from '@/interfaces/com-inf-log-audit.interface';
import { ComInfLogAuditService } from '@/services/com-inf-log-audit.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  DataDialog,
  TbbeConfig,
  ColumnsTbbeConfig,
  TbBeComponent,
  SearchChangedEvent,
} from '@epas/core';

@Component({
  standalone: true,
  selector: 'app-change-log-detail',
  imports: [ReactiveFormsModule, CommonModule, BtnComponent, TbBeComponent],
  templateUrl: './change-log-detail.component.html',
  styleUrl: './change-log-detail.component.scss',
})
export class ChangeLogDetailComponent implements OnInit {
  title = 'Chi tiết nhật ký thay đổi';
  form!: FormGroup;
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  keywordSearch = '';
  logAudit!: ComInfLogAudit;
  dataTable!: ComInfLogAudit[];
  params: any = {
    keyword: this.keywordSearch,
    page: this.currentPage,
    size: this.pageSize,
  };

  private readonly dialogRef = inject(MatDialogRef<ChangeLogDetailComponent>, { optional: true });
  private readonly auditLogService = inject(ComInfLogAuditService);
  public data = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    this.logAudit = this.data.data;
  }

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'fieldName', label: 'Đối tượng thay đổi', width: '130px' },
    { key: 'oldValue', label: 'Giá trị ban đầu', width: '120px' },
    { key: 'newValue', label: 'Giá trị mới' },
  ];

  ngOnInit(): void {
    this.getDetail();
  }

  getDetail() {
    this.isLoading = true;

    this.params.auditId = this.logAudit.auditId;
    this.auditLogService.getDetail(this.params).subscribe({
      next: (res: any) => {
        this.dataTable = res.data.content;
        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.params.page = dataSearch.paginator.pageIndex;
    this.params.size = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm ?? this.keywordSearch;
    this.params.keyword = this.keywordSearch;
    this.getDetail();
  }

  closeModal() {
    this.dialogRef?.close(true);
  }
}
