import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { TitleDetailComponent } from '@/components/title/title-detail/title-detail.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { TitleService } from '@/services/title.service';
import { OrganizationService } from '@/services/organization.service';
import { TitleModel } from '@/interfaces/title.interface';
import { Organization } from '@/interfaces/organization.interface';

@Component({
  selector: 'app-title',
  imports: [TbBeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './title.component.html',
  styleUrls: ['./title.component.scss'],
  standalone: true,
})
export class TitleComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly hrmInfTitleService = inject(TitleService);
  private readonly organizationService = inject(OrganizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  title = 'Thông tin chức danh';
  subtitle = 'Danh sách chức danh';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: TitleModel[] = [];
  lstOrganization: Organization[] = [];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'titleCode', label: 'Mã chức danh' },
    { key: 'titleName', label: 'Tên chức danh' },
    { key: 'orgName', label: 'Chi nhánh' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: TitleModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: TitleModel) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    this.loadData();
  }
  loadData() {
    forkJoin({
      data: this.hrmInfTitleService.search(this.searchTerm, 
      {
        page: this.pageIndex,
        size: this.pageSize,
      }),
    }).subscribe({
      next: ({ data }) => {
        this.tableData = data.data.content.map((item) => ({
          ...item,
          status: item.isActive === 1 ? 'Hiệu lực' : 'Hết hiệu lực',
        }));
        this.totalElements = data.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  onView(row: TitleModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(TitleDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.loadData();
        }
      },
    });
  }

  openConfirmDelete(row: TitleModel) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.titleCode);
        }
      },
    });
  }

  deleteItem(titleCode: string): void {
    this.hrmInfTitleService.delete(titleCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.loadData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa chức danh thất bại!', 'Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {

      const fileName = 'danh-sach-chuc-danh';
      this.hrmInfTitleService.export(fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Tải file thất bại!');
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
