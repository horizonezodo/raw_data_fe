import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { FormClientComponent } from './client-management/form-client/form-client.component';
import {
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
import { ClientsService } from '@/services/clients.service';
import { Client } from '@/interfaces/client.interface';

@Component({
  selector: 'app-clients',
  imports: [TitleFlexComponent, BtnComponent, TbFeComponent],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
})
export class ClientsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly clientService = inject(ClientsService);

  clientData: Client[] = [];
  title = 'Client';
  subtitle = 'Danh sách Client';
  isLoading = true;
  tbConfig: TbfeConfig = {
    sort: true,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
  };
  actions: ActionTbfeConfig[] = [
    {
      type: 'delete',
      onClick: (row: Client) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'clientId',
      label: 'Client ID',
    },
    { key: 'name', label: 'Tên Client' },
    { key: 'protocol', label: 'Type' },
    { key: 'description', label: 'Mô tả' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (!this.clientService) {
      this.isLoading = false;
      return;
    }
    this.clientService.findAll().subscribe({
      next: (res: { data: Client[] }) => {
        this.clientData = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      },
    });
  }

  clientView(row: any) {
    const client = row as Client;

    const currentUrl = this.router.url;
    const route = `${currentUrl}/${client.id}`;
    this.router.navigate([route]);
  }

  onAdd() {
    const dialogRef = this.dialog.open(FormClientComponent, {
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

  openConfirmDelete(row: Client) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: Client) {
    if (row.id && this.clientService) {
      this.clientService.delete(row.id).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa client thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Xóa client thất bại', 'Errors');
        },
      });
    }
  }
}
