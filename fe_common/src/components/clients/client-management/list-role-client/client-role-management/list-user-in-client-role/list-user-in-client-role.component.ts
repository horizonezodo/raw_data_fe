import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  TbBeComponent,
  TbbeConfig,
  ToastService,
} from '@epas/core';
import { ClientRoleService } from '@/services/client-role.service';
import { User } from '@/interfaces/user.interface';

@Component({
  selector: 'app-list-user-in-client-role',
  imports: [TbBeComponent, BtnComponent, CommonModule],
  templateUrl: './list-user-in-client-role.component.html',
  styleUrls: ['./list-user-in-client-role.component.scss'],
})
export class ListUserInClientRoleComponent implements OnInit {
  private readonly clientRoleService = inject(ClientRoleService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly location = inject(Location);

  @Input() clientId!: string;
  @Input() roleName!: string;
  isLoading = true;
  userData: User[] = [];
  currentPage = 0;
  pageSize = 10;
  totalItems = 0;

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'username', label: 'User name' },
    { key: 'email', label: 'Email' },
    { key: 'firstName', label: 'First name' },
    { key: 'lastName', label: 'Last name' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.clientId && this.roleName) {
      this.clientRoleService.listUserByRole(this.clientId, this.roleName).subscribe({
        next: (res: { data: User[] }) => {
          this.userData = res.data;
          this.totalItems = res.data.length;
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
  }

  onBack() {
    this.location.back();
  }
}
