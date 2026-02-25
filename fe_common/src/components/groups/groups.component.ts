import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';

import { GroupDetailsComponent } from './group-details/group-details.component';
import { AddGroupComponent } from './add-group/add-group.component';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  ExportExcelRequest,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { Group } from '@/interfaces/group.interface';
import { GroupsService } from '@/services/groups.service';

@Component({
  selector: 'app-groups',
  imports: [TbFeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './groups.component.html',
  styleUrl: './groups.component.scss',
})
export class GroupsComponent implements OnInit {
  @ViewChild(MatAccordion) accordion!: MatAccordion;
  isLoading = false;
  title = 'Thông tin nhóm người dùng';
  subTitle = 'Danh sách nhóm người dùng';
  groupData: Group[] = [];
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  tbConfig: TbfeConfig = {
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

  columns: ColumnsTbfeConfig[] = [
    { key: 'name', label: 'Tên nhóm người dùng', width: '200px' },
    { key: 'parentName', label: 'Nhóm cấp cha' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: Group) => this.openGroupModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: Group) => this.openConfirmDelete(row),
    },
  ];

  private readonly groupService = inject(GroupsService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;
    this.groupService.findAll().subscribe({
      next: (res: any) => {
        this.pageIndex = 0;
        this.groupData = res.data;
        for (const group of this.groupData) {
          if (group.parentId) {
            const parentGroup = this.groupData.find(
              (item) => item.id === group.parentId,
            );
            if (parentGroup) {
              group.parentName = parentGroup.name;
            } else {
              group.parentName = '';
            }
          } else {
            group.parentName = '';
          }
        }
        this.totalElements = this.groupData.length;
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

  openGroupModal(data?: Group, action?: Action) {
    const dialogRef = this.dialog.open(GroupDetailsComponent, {
      data: { data, action },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  onAdd() {
    const dialogRef = this.dialog.open(AddGroupComponent, {
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: Group) {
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

  deleteData(row: Group) {
    if (row.id) {
      this.groupService.delete(row.id).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa group thành công', 'Thành công');
        },
        error: () => {
          this.toastService.showError('Xóa group thất bại', 'Lỗi');
        },
      });
    }
  }

  downloadExcel(event: boolean) {
    if (event) {
      console.log('Download Excel');
      const exportRequest: ExportExcelRequest = {
        labels: this.columns.map((col) => ({
          key: col.key,
          value: col.label,
        })),
      };

      const fileName = 'danh-sach-group';
      this.groupService.downloadExcel(exportRequest, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Lỗi');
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

  openViewDetail(rowData: any) {
    this.openGroupModal(rowData, Action.VIEW);
  }
}
