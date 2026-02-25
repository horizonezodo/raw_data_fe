import { HrmInfEmployee } from '@/interfaces/hrm-inf-employee.interface';
import { HrmInfEmployeeService } from '@/services/hrm-inf-employee.service';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'app-chose-user',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './chose-user.component.html',
  styleUrls: ['./chose-user.component.sass'],
})
export class ChoseUserComponent implements OnInit {
  private readonly hrmInfEmployeeService = inject(HrmInfEmployeeService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<ChoseUserComponent>);

  userData: HrmInfEmployee[] = [];
  outputData: HrmInfEmployee[] = [];
  tmpData: HrmInfEmployee[] = [];
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;
  pageSizes = [5, 10, 20, 50];
  isLoading = true;
  keySearch = '';
  tbConfig: TbfeConfig = {
    select: true,
    selectedOne: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'userId', label: 'Mã người dùng' },
    { key: 'employeeName', label: 'Tên người dùng' },
    { key: 'email', label: 'Email' },
    { key: 'mobileNumber', label: 'Số điện thoại' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.hrmInfEmployeeService.getAll().subscribe({
      next: (res: { data: HrmInfEmployee[] }) => {
        this.userData = res.data;
        this.tmpData = this.userData;
        this.totalItems = this.userData.length;
        this.updatePaginator(this.tmpData);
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

  onSearchAll(keyword: string) {
    if (keyword === '') {
      this.userData = this.tmpData;
    }
    this.currentPage = 0;
    const filteredData = this.tmpData.filter((emp) => {
      const name = emp.employeeName?.toLowerCase() || '';
      const email = emp.email?.toLowerCase() || '';
      const userID = emp.userId?.toLowerCase() || '';
      const mobilePhone = emp.mobileNumber?.toLowerCase() || '';
      return (
        name.includes(keyword.toLowerCase()) ||
        email.includes(keyword.toLowerCase()) ||
        userID.includes(keyword.toLowerCase()) ||
        mobilePhone.includes(keyword.toLowerCase())
      );
    });
    this.totalItems = filteredData.length;
    this.updatePaginator(filteredData);
  }

  updatePaginator(data: HrmInfEmployee[]) {
    const startIndex = this.currentPage * this.pageSize;
    this.userData = data.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: { pageIndex: number; pageSize: number }) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginator(this.tmpData);
  }

  viewAll() {
    this.currentPage = 0;
    this.pageSize = this.tmpData.length;
    this.updatePaginator(this.tmpData);
  }

  closeModal() {
    this.dialogRef.close(false);
  }

  onSelectedChange(event: any[]) {
    this.outputData = event;
    console.log(this.outputData);
  }

  onAdd() {
    this.dialogRef.close(this.outputData);
  }
}
