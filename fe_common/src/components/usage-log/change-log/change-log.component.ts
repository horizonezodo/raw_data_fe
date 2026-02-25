import { ComInfLogAudit } from '@/interfaces/com-inf-log-audit.interface';
import { LogSearchRequest } from '@/interfaces/log-search-request.interface';
import { ComInfLogAuditService } from '@/services/com-inf-log-audit.service';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  ColumnsTbbeConfig,
  TbbeConfig,
  ToastService,
  TbBeComponent,
  SearchChangedEvent,
  MODAL_SIZE,
} from '@epas/core';

import { ChangeLogDetailComponent } from './change-log-detail/change-log-detail.component';

@Component({
  standalone: true,
  selector: 'app-change-log',
  imports: [TbBeComponent],
  templateUrl: './change-log.component.html',
  styleUrl: './change-log.component.scss',
})
export class ChangeLogComponent implements OnInit {
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  keywordSearch = '';
  dataTable: ComInfLogAudit[] = [];
  @Input() logSearchRequest: LogSearchRequest = {} as LogSearchRequest;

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
    { key: 'tableName', label: 'Đối tượng', width: '120px' },
    { key: 'fieldName', label: 'Tên trường', width: '120px' },
    { key: 'username', label: 'User truy cập' },
    { key: 'eventTime', label: 'Thời gian truy cập', width: '120px', type: 'date-time-string' },

    { key: 'clientIp', label: 'Địa chỉ IP' },

    { key: 'browserInfo', label: 'Trình duyệt' },

    { key: 'oldValue', label: 'Giá trị ban đầu' },
    { key: 'newValue', label: 'Giá trị mới' },
  ];

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly auditLogService = inject(ComInfLogAuditService);
  private readonly dialog = inject(MatDialog);

  params: any = {
    keyword: this.keywordSearch,
    page: this.currentPage,
    size: this.pageSize,
  };

  ngOnInit() {
    this.getData(this.logSearchRequest);
  }

  getData(data?: LogSearchRequest) {
    this.isLoading = true;

    this.auditLogService.searchAll(this.params, data).subscribe({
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
    this.getData(this.logSearchRequest);
  }

  openModal(data?: any, action?: string, title?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(ChangeLogDetailComponent, {
      data: { data, action: action, title: title },
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageSize = 10;
          this.currentPage = 0;
          this.getData(this.logSearchRequest);
        }
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách nhật ký thay đổi';

      this.auditLogService.downloadExcel(this.logSearchRequest, 'all', fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }
}
