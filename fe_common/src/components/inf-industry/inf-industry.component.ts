import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ReplaySubject, takeUntil } from 'rxjs';
import { InfIndustryDetailComponent } from './inf-industry-detail/inf-industry-detail.component';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import {
  ToastService,
  TbbeConfig,
  ColumnsTbbeConfig,
  ActionTbbeConfig,
  Action,
  SearchChangedEvent,
  MODAL_SIZE,
  ConfirmDialogComponent,
  TbBeComponent,
  BtnComponent,
  TitleFlexComponent,
} from '@epas/core';
import { OrganizationService } from '@/services/organization.service';
import { CtgInfIndustryResponse } from '@/interfaces/ctg-crm-industry.interface';
import { ExportExcelDTO } from '@/interfaces/ExportExcel.interface';
import { CtgInfIndustryService } from '@/services/ctg-inf-industry.service';
import { Organization } from '@/interfaces/organization.interface';

@Component({
  selector: 'lib-inf-industry',
  standalone: true,
  imports: [CommonModule, TbBeComponent, BtnComponent, TitleFlexComponent],
  templateUrl: './inf-industry.component.html',
  styleUrls: ['./inf-industry.component.scss'],
})
export class InfIndustryComponent implements OnInit, OnDestroy {
  // ---------- inject() thay cho constructor ----------
  private readonly dialog = inject(MatDialog);
  private readonly infIndustryService = inject(CtgInfIndustryService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly organizationService = inject(OrganizationService);

  title: string = 'Ngành kinh tế';
  subtitle: string = 'Danh sách ngành kinh tế';

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  private readonly destroyed$ = new ReplaySubject<false>(1);

  isLoading = true;
  tabelData: CtgInfIndustryResponse[] = [];
  exportExcel!: ExportExcelDTO;
  organizations: Organization[] = [];
  organizationMap: Map<string, string> = new Map<string, string>();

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
    { key: 'industryCode', label: 'Mã ngành kinh tế' },
    { key: 'industryName', label: 'Tên ngành kinh tế', width: '150px' },
    { key: 'orgCode', label: 'Chi nhánh' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgInfIndustryResponse) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgInfIndustryResponse) => this.openConfirmDelete(row),
    },
  ];

  // --------------------------------------------------------------------

  ngOnInit(): void {
    this.getOrganizations();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  getData() {
    this.isLoading = true;

    const params = {
      filter: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'modifiedDate,desc',
    };

    this.infIndustryService.searchAll(params).subscribe({
      next: (res) => {
        this.tabelData = res.data.content.map((item) => ({
          ...item,
          orgCode: this.organizationMap.get(item.orgCode) || '',
        }));

        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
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
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  onView(row: CtgInfIndustryResponse) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(InfIndustryDetailComponent, {
      data: {
        data: { ...data, organizations: this.organizations },
        action: action,
      },
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: CtgInfIndustryResponse) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: number): void {
    this.infIndustryService.delete(id).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      this.exportExcel = {
        labels: this.columns.map((col) => col.label),
        fileName: 'Danh-sach-nganh-kinh-te',
      };

      this.infIndustryService.downloadExcel(this.searchTerm, this.exportExcel.labels).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, this.exportExcel.fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Errors');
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

  getOrganizations(): void {
    this.organizationService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Organization[]) => {
          this.organizations = response;
          this.organizationMap = new Map(
            this.organizations.map((item) => [item.orgCode, item.orgName]),
          );
          this.getData();
        },
        error: () => {
          this.toastService.showError('Lấy danh sách tổ chức tín dụng thất bại!');
        },
      });
  }
}
