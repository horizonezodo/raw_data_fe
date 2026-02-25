import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { ExportExcelDTO, HrmInfTitleModel, HrmInfTitleService, Organization, OrganizationService } from 'category-data-access';
import { ActionTbbeConfig, ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { HrmInfTitleDetailComponent } from './HrmInfTitleDetail/HrmInfTitleDetail.component';
import { forkJoin } from 'rxjs';
@Component({
  selector: 'lib-hrm-inf-title',
  templateUrl: './HrmInfTitle.component.html',
  styleUrls: ['./HrmInfTitle.component.scss'],
})
export class HrmInfTitleComponent implements OnInit{
  title: string = 'Thông tin chức danh';
  subtitle: string = 'Danh sách chức danh';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  isLoading = true;
  selectedItem: any[]
  searchFilter = new SearchFilter();
  tabelData: HrmInfTitleModel[] = [];
  lstOrganization: Organization[] = [];
  exportExcel: ExportExcelDTO;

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
    { key: 'positionName', label: 'Tên chức vụ'},
    { key: 'orgName', label: 'Tên đơn vị' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: HrmInfTitleModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: HrmInfTitleModel) => this.openConfirmDelete(row),
    },
  ];

  constructor(
    private dialog: MatDialog,
    private hrmInfTitleService: HrmInfTitleService,
     private organizationService: OrganizationService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) { }

 ngOnInit(): void {
  this.loadData();
}
  loadData(){
    forkJoin({
    orgs: this.organizationService.getAllOrganization(),
    data: this.hrmInfTitleService.search(this.searchTerm, { page: this.pageIndex, size: this.pageSize })
  }).subscribe({
    next: ({ orgs, data }) => {
      this.lstOrganization = orgs.data;
      this.tabelData = data.data.content;
      this.totalElements = data.data.totalElements;

      const orgMap = new Map(this.lstOrganization.map(org => [org.orgCode, org.orgName]));
      this.tabelData = this.tabelData.map(item => ({
        ...item,
        orgName: orgMap.get(item.orgCode ?? '') || undefined
      }));

      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.toastService.showError(err.error.message, 'Thất bại');
      console.log(err.message);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
  }

   getAllOrganization(){
    this.organizationService.getAllOrganization().subscribe({
      next: (res) => {
        this.lstOrganization = res.data;
        
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);

        this.cdr.detectChanges();
      },
    });
  }

  getData() {
    this.isLoading = true;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.hrmInfTitleService.search(this.searchTerm, pageable).subscribe({
      next: (res) => {
        this.tabelData = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);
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
    this.loadData();
  }

  onView(row: HrmInfTitleModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(HrmInfTitleDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus:false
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

  openConfirmDelete(row: HrmInfTitleModel) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.titleCode);
        }
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.hrmInfTitleService.delete(templateCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.loadData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      this.exportExcel = {
        labels: this.columns.map(col => col.label),
        fileName: 'Danh_sach_chuc_danh'
      };
      this.hrmInfTitleService.export(this.exportExcel).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, this.exportExcel.fileName.concat('.xlsx'));
        },
        error: (e: any) => {
          console.error(e);
          this.toastService.showError(e.error.message, 'Errors');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
