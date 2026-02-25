import { ComInfLogActivity } from '@/interfaces/com-inf-log-activity.interface';
import { LogSearchRequest } from '@/interfaces/log-search-request.interface';
import { ComInfLogActivityService } from '@/services/com-inf-log-activity.service';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  ColumnsTbbeConfig,
  TbbeConfig,
  TbBeComponent,
  SearchChangedEvent,
  MODAL_SIZE,
} from '@epas/core';
import { UsageLogDetailComponent } from './usage-log-detail/usage-log-detail.component';

@Component({
  standalone: true,
  selector: 'app-log',
  imports: [TbBeComponent],
  templateUrl: './log.component.html',
  styleUrl: './log.component.scss',
})
export class LogComponent implements OnInit {
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  keywordSearch = '';
  dataTable!: ComInfLogActivity[];

  @Input() logSearchRequest: LogSearchRequest = {} as LogSearchRequest;
  params: any = {
    keyword: this.keywordSearch,
    page: this.currentPage,
    size: this.pageSize,
  };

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
    { key: 'eventTime', label: 'Thời gian truy cập', width: '120px', type: 'date-time-string' },
    { key: 'username', label: 'User truy cập', width: '120px' },
    { key: 'functionCode', label: 'Chức năng' },
    { key: 'actionName', label: 'Nội dung' },

    { key: 'durationTime', label: 'Thời gian xử lý' },

    { key: 'clientIp', label: 'Địa chỉ IP' },
    { key: 'browserInfo', label: 'Trình duyệt' },
    { key: 'statusCode', label: 'Trạng thái' },
  ];

  private readonly dialog = inject(MatDialog);

  private readonly cdr = inject(ChangeDetectorRef);

  private readonly activityLogService = inject(ComInfLogActivityService);

  ngOnInit() {
    this.getData(this.logSearchRequest);
  }

  getData(data?: LogSearchRequest) {
    this.isLoading = true;
    this.activityLogService.searchAll(this.params, data).subscribe({
      next: (res: any) => {
        this.dataTable = res.data.content;
        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        for (const item of this.dataTable) {
          if (item.statusCode === '200') {
            item.statusCode = 'Thành công';
          } else {
            item.statusCode = 'Thất bại';
          }
        }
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

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(UsageLogDetailComponent, {
      data: { data, action: action },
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
      const fileName = 'Danh sách nhật ký người dùng';

      this.activityLogService.downloadExcel(this.logSearchRequest, 'all', fileName).subscribe({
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
