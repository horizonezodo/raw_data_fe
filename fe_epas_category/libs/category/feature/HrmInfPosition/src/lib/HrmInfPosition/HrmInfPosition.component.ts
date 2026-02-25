import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { ExportExcelDTO, HrmInfPositionModel, HrmInfPositionService } from 'category-data-access'
import { ActionTbbeConfig, ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { HrmInfPositionDetailComponent } from './HrmInfPositionDetail/HrmInfPositionDetail.component';
@Component({
  selector: 'lib-hrm-inf-position',
  templateUrl: './HrmInfPosition.component.html',
  styleUrls: ['./HrmInfPosition.component.scss'],
})
export class HrmInfPositionComponent implements OnInit {
  title: string = 'Thông tin chức vụ';
  subtitle: string = 'Danh sách chức vụ';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  isLoading = true;
  selectedItem: any[]
  searchFilter = new SearchFilter();
  tabelData: HrmInfPositionModel[] = [];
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
    { key: 'positionCode', label: 'Mã chức vụ' },
    { key: 'positionName', label: 'Tên chức vụ' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: HrmInfPositionModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: HrmInfPositionModel) => this.openConfirmDelete(row),
    },
  ];

  constructor(
    private dialog: MatDialog,
    private hrmInfPositionService: HrmInfPositionService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.hrmInfPositionService.search(this.searchTerm, pageable).subscribe({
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
    this.getData();
  }

  onView(row: HrmInfPositionModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(HrmInfPositionDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus:false
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: HrmInfPositionModel) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.positionCode);
        }
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.hrmInfPositionService.delete(templateCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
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
        fileName: 'Danh_sach_chuc_vu'
      };
      this.hrmInfPositionService.export(this.exportExcel).subscribe({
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