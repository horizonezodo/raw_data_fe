import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { EconomicTypeDetailComponent } from './economic-type-detail/economic-type-detail.component';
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

import { OrganizationService } from '@/services/organization.service';
import { Organization } from '@/interfaces/organization.interface';
import { CtgInfEconomicTypeResponse } from '@/interfaces/ctg-inf-economic-type.interface';
import { ExportExcelDTO } from '@/interfaces/ExportExcel.interface';
import { CtgInfEconomicTypeService } from '@/services/ctg-inf-economic-type.service';

@Component({
  selector: 'lib-economic-type',
  templateUrl: './economic-type.component.html',
  styleUrls: ['./economic-type.component.scss'],
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
})
export class EconomicTypeComponent implements OnInit, OnDestroy {
  title: string = 'Sản phẩm dịch vụ';
  subtitle: string = 'Danh sách loại hình kinh tế';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  isLoading = true;
  tabelData: CtgInfEconomicTypeResponse[] = [];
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
    { key: 'economicTypeCode', label: 'Mã loại hình kinh tế', width: '150px' },
    { key: 'economicTypeName', label: 'Tên loại hình kinh tế', width: '150px' },
    { key: 'orgCode', label: 'Chi nhánh' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgInfEconomicTypeResponse) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgInfEconomicTypeResponse) => this.openConfirmDelete(row),
    },
  ];

  private readonly ctgInfEconomicTypeService = inject(CtgInfEconomicTypeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnInit(): void {
    this.getOrganizations();
  }

  getData() {
    this.isLoading = true;

    const params = {
      filter: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'modifiedDate,desc',
    };

    this.ctgInfEconomicTypeService.searchAll(params).subscribe({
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

  onView(row: CtgInfEconomicTypeResponse) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(EconomicTypeDetailComponent, {
      data: {
        data: { ...data, organizations: this.organizations },
        action: action,
      },
      ...MODAL_SIZE.LARGE,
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

  openConfirmDelete(row: CtgInfEconomicTypeResponse) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: number): void {
    this.ctgInfEconomicTypeService.delete(id).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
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
        fileName: 'Danh-sach-loai-hinh-kinh-te',
      };
      this.ctgInfEconomicTypeService
        .downloadExcel(this.searchTerm, this.exportExcel.labels)
        .subscribe({
          next: (res: any) => {
            const blob = res.body as Blob;
            this.saveFile(blob, this.exportExcel.fileName.concat('.xlsx'));
          },
          error: (e: any) => {
            console.error(e);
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
        next: (organizations: Organization[]) => {
          this.organizations = organizations;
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
