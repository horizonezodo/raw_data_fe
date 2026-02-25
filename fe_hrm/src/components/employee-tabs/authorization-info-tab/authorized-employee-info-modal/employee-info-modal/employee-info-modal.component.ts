import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { TbfeConfig, TbFeComponent, ColumnsTbfeConfig, BtnComponent } from '@epas/core';

import { EmployeeInfo } from '@/interfaces/employee-tabs.interface';

@Component({
  selector: 'app-employee-info-modal',
  imports: [CommonModule, TbFeComponent, BtnComponent],
  templateUrl: './employee-info-modal.component.html',
  styleUrls: ['./employee-info-modal.component.scss'],
  standalone: true,
})
export class EmployeeInfoModalComponent {
  private readonly dialogRef = inject(MatDialogRef<EmployeeInfoModalComponent>);

  title = 'Thông tin nhân viên';

  employeeInfo: EmployeeInfo[] = [
    {
      employeeCode: '12345678901',
      employeeName: 'John Doe',
      mobileNumber: '0909090909',
      identificationId: '1234567890',
      orgUnitName: 'Phòng ban 1',
      positionName: 'Chức vụ 1',
    },
    {
      employeeCode: '12345678902',
      employeeName: 'John Doe',
      mobileNumber: '0909090909',
      identificationId: '1234567890',
      orgUnitName: 'Phòng ban 2',
      positionName: 'Chức vụ 2',
    },
    {
      employeeCode: '12345678903',
      employeeName: 'John Doe',
      mobileNumber: '0909090909',
      identificationId: '1234567890',
      orgUnitName: 'Phòng ban 3',
      positionName: 'Chức vụ 3',
    },
  ];
  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  selectedEmployee: EmployeeInfo | null = null;
  tbConfig: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    selectedOne: true,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'employeeCode', label: 'Mã nhân viên', type: 'text' },
    { key: 'employeeName', label: 'Tên nhân viên', type: 'text' },
    { key: 'mobileNumber', label: 'Số di động', type: 'text' },
    { key: 'identificationId', label: 'Số định danh', type: 'text' },
    { key: 'orgUnitName', label: 'Phòng ban', type: 'text' },
    { key: 'positionName', label: 'Chức vụ', type: 'text' },
  ];

  onSelectedChange(employees: EmployeeInfo[]): void {
    this.selectedEmployee = employees[0] ?? null;
  }

  onRowDoubleClick(employee: EmployeeInfo): void {
    this.selectedEmployee = employee;
    this.dialogRef.close(employee);
  }

  onSave(): void {
    this.dialogRef.close(this.selectedEmployee);
  }

  onClose(): void {
    this.dialogRef.close(null);
  }
}
