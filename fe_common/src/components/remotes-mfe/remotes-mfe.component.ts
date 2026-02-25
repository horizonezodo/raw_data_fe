import { ChangeDetectorRef, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { RemotesMfeDetailComponent } from './remotes-mfe-detail/remotes-mfe-detail.component';
import { MatAccordion } from '@angular/material/expansion';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { RemoteUrl } from '@/interfaces/remote-url.interface';
import { RemoteDynamicService } from '@/services/remote-dynamic.service';

@Component({
  selector: 'app-remotes-mfe',
  imports: [CommonModule, TbFeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './remotes-mfe.component.html',
  styleUrls: ['./remotes-mfe.component.scss'],
})
export class RemotesMfeComponent implements OnInit {
  @ViewChild(MatAccordion) accordion!: MatAccordion;
  isLoading = true;
  remoteData: RemoteUrl[] = [];
  title = 'Danh sách MFE';
  subtitle = 'Quản lý cấu hình Remote Module (MFE)';
  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
    showTotalRecord: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'remoteName', label: 'Tên MFE' },
    { key: 'remotePath', label: 'Path' },
    { key: 'remoteUrl', label: 'Địa chỉ URL MFE' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: RemoteUrl) => this.onSave(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: RemoteUrl) => this.openConfirmDelete(row),
    },
  ];

  private readonly remoteService = inject(RemoteDynamicService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.remoteService.getAllUrl().subscribe({
      next: (res: any) => {
        this.remoteData = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Lỗi');
      },
    });
  }

  onSave(data?: RemoteUrl, action?: Action) {
    const dialogRef = this.dialog.open(RemotesMfeDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  addRemote() {
    this.onSave(undefined, Action.ADD);
  }

  viewRemote(row: any) {
    this.onSave(row, Action.VIEW);
  }

  openConfirmDelete(row: RemoteUrl) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: RemoteUrl) {
    if (row.remoteName) {
      this.remoteService.delete(row.remoteName).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa remote thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Xóa remote thất bại', 'Errors');
        },
      });
    }
  }
}
