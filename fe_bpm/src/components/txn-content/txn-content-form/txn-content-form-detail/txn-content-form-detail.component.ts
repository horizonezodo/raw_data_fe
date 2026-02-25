import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbbeConfig,
  TbFeComponent,
  ToastService,
} from '@epas/core';
import { MatDialog } from '@angular/material/dialog';
import {
  ComCfgTxnContentDtlDto,
  ComCfgTxnContentDtlSaveDto,
  TxnContentSearch,
} from '@/interfaces/com-cfg-txn-content.interface';
import { ComCfgTxnContentService } from '@/services/com-cfg-txn-content.service';
import {
  TxnContentFormDetailItemComponent
} from '@/components/txn-content/txn-content-form/txn-content-form-detail/txn-content-form-detail-item/txn-content-form-detail-item.component';

@Component({
  selector: 'app-txn-content-dtl',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './txn-content-form-detail.component.html',
})
export class TxnContentFormDetailComponent implements OnInit, OnChanges {
  @Input() readonly = false;
  @Input() data: ComCfgTxnContentDtlSaveDto[] = [];
  @Input() contentCode = '';

  @Output() dataChange = new EventEmitter<ComCfgTxnContentDtlSaveDto[]>();
  @Output() contentTextChange = new EventEmitter<string>();

  pageIndex = 0;
  pageSize = 10;
  title = 'Thông tin chi tiết thành phần diễn giải';
  isLoading: boolean = false;

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  searchReq: TxnContentSearch = {
    keyword: '',
    moduleCodes: [],
    pageNumber: 0,
    pageSize: 10,
    sortBy: 'modifiedDate',
    sortDirection: 'desc',
  };

  columns = [
    {
      key: 'contentDtlCode',
      label: 'Mã thành phần',
    },
    {
      key: 'contentValueTypeName',
      label: 'Kiểu dữ liệu',
    },
    {
      key: 'contentValue',
      label: 'Giá trị nội dung',
    },
    {
      key: 'sortNumber',
      label: 'Thứ tự',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: Action.EDIT,
      onClick: (row: ComCfgTxnContentDtlDto) => this.openModal(row, Action.EDIT),
    },
    {
      type: Action.DELETE,
      onClick: (row: ComCfgTxnContentDtlDto) => this.deleteRow(row),
    },
  ];

  get tableActions(): ActionTbbeConfig[] {
    if (this.readonly) {
      return [];
    }

    return this.actions;
  }

  private readonly dialog = inject(MatDialog);
  private readonly contentService = inject(ComCfgTxnContentService);
  private readonly toast = inject(ToastService);

  ngOnInit(): void {
    this.emitChange();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']?.currentValue) {
      this.emitChange();
    }
  }

  onAdd(): void {
    this.openModal(undefined, Action.ADD);
  }

  onRowDblClick(row: unknown): void {
    this.openModal(row, Action.VIEW);
  }

  private deleteRow(row: ComCfgTxnContentDtlSaveDto): void {
    this.data = this.data.filter((x) => x !== row);
    this.emitChange();
  }

  private openModal(row?: any, action?: Action): void {
    const size = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TxnContentFormDetailItemComponent, {
      width: size.width,
      height: size.height,
      data: {
        action,
        data: row,
        contentCode: this.contentCode,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;

      const normalized: ComCfgTxnContentDtlSaveDto = {
        ...result,
        contentValueType: result.contentValueType ?? row?.contentValueType,
      };

      if (action === Action.ADD) {
        this.data = [...this.data, normalized];
      }

      if (action === Action.EDIT && row) {
        Object.assign(row, normalized);
      }

      this.emitChange();
    });
  }

  private emitChange(): void {
    this.dataChange.emit([...this.data]);
  }

  onExportExcel(): void {
    if (this.data?.length) {
      const fileNameDefault = 'Thanh_phan_dien_giai.xlsx';
      this.contentService.exportExcelDetail(this.data, fileNameDefault).subscribe({
        next: (res: any) => {
          const blob = new Blob([res.body], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });

          const contentDisposition = res.headers?.get('content-disposition');
          let fileName = fileNameDefault;

          if (contentDisposition) {
            const match = contentDisposition.match(/filename\*=UTF-8''(.+)|filename="?(.+)"?/);
            if (match) {
              fileName = decodeURIComponent(match[1] || match[2]);
            }
          }

          const url = globalThis.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.click();
          globalThis.URL.revokeObjectURL(url);
        },
        error: () => {
          this.toast.showError('Xuất Excel thất bại');
        },
      });
    }
  }

  onSearchChanged(event: SearchChangedEvent): void {
    const { searchTerm, paginator, sort } = event;

    this.searchReq = {
      ...this.searchReq,
      keyword: searchTerm?.trim() || '',
      pageNumber: paginator?.pageIndex ?? 0,
      pageSize: paginator?.pageSize ?? 10,
      sortBy: sort?.active || 'modifiedDate',
      sortDirection: sort?.direction || 'desc',
    };

    this.loadDtl(event);
  }

  loadDtl(event?: SearchChangedEvent): void {
    if (!this.contentCode) return;

    this.contentService.detailSearch(this.contentCode, event).subscribe((res) => {
      const page = res.data;

      this.data = page.content.map((x): ComCfgTxnContentDtlSaveDto => {
        return {
          id: x.id,
          contentDtlCode: x.contentDtlCode,
          contentValueType: x.contentValueType,
          contentValueTypeName: x.contentValueTypeName,
          contentValue: x.contentValue,
          sortNumber: x.sortNumber,
          formatMask: x.formatMask,
          length: x.length,
        };
      });
    });
  }

  onCreateContent(): void {
    const contentText = [...this.data]
      .sort((a, b) => (a.sortNumber ?? 0) - (b.sortNumber ?? 0))
      .map(item => item.contentValue ?? '')
      .join(' ');
    this.contentTextChange.emit(contentText);
  }
}
