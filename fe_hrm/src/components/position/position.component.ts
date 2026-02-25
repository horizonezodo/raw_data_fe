import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { PositionDetailComponent } from './position-detail/position-detail.component';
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
import { PositionService } from '@/services/position.service';
import { PositionModel } from '@/interfaces/position.interface';
import { environment } from '@/environments/environment';

@Component({
  selector: 'app-position',
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  templateUrl: './position.component.html',
  styleUrls: ['./position.component.scss'],
  standalone: true,
})
export class PositionComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly hrmInfPositionService = inject(PositionService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  title = 'Thông tin chức vụ';
  subTitle = 'Danh sách chức vụ';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: PositionModel[] = [];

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
    { key: 'titleName', label: 'Chức danh' },
    { key: 'orgLevelName', label: 'Cấp tổ chức' },
    { key: 'isManagerText', label: 'Cấp quản lý' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: PositionModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: PositionModel) => this.openConfirmDelete(row),
    },
  ];

  //constructor() {}

  ngOnInit(): void {
    console.log("URL_API_HRM", environment.urlHrm);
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
        this.tableData = res.data.content.map((item) => ({
          ...item,
          isManagerText: item.isManager === 1 ? 'Có' : 'Không',
        }));
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lấy danh sách chức vụ thất bại!');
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
    this.getData();
  }

  onView(row: PositionModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(PositionDetailComponent, {
      data: { data, action: action },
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

  openConfirmDelete(row: PositionModel) {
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

  deleteItem(id: string): void {
    this.hrmInfPositionService.delete(id).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa chức vụ thất bại!');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'danh-sach-chuc-vu';

      this.hrmInfPositionService.export(fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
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
}
