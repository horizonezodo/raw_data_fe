import { Component, Inject, OnInit, HostListener } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ColumnsTbbeConfig, TbbeConfig } from 'tb-be';
import { AuthService, ResourceMappingDto } from 'admin/data-access';

@Component({
  selector: 'lib-transaction-branch',
  templateUrl: './transaction-branch.component.html',
  styleUrls: ['./transaction-branch.component.scss'],
})
export class TransactionBranchComponent implements OnInit {
  isLoading: false;
  dataTable: ResourceMappingDto[] = [];
  dto: ResourceMappingDto;
  preselectedField = 'active';
  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: false,
    emitOnSortChange: false,
    add: false,
    selectedOne: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'resourceCode', label: 'Mã chi nhánh' },
    { key: 'resourceName', label: 'Tên chi nhánh' },
    { key: 'activeDate', label: 'Ngày hoạt động' },
    { key: 'recordStatus', label: 'Trạng thái COB' },
  ];

  constructor(
    public dialogRef: MatDialogRef<TransactionBranchComponent>,
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.dataTable = data.dtoMapping;
  }

  ngOnInit(): void {
    this.loadLoginInfo();
  }

  loadLoginInfo() {
    const loginInfo = this.authService.getLoginInfo();
    if (loginInfo) {
      const currResourceCode = loginInfo.resource.resourceCode;
      this.dataTable = this.dataTable.map((item) => {
        if (item.resourceCode === currResourceCode) {
          return {
            ...item,
            active: true,
          };
        }
        return item;
      });
    }
  }

  clickSelect(rows: ResourceMappingDto[]) {
    this.dto = rows[0];
  }

  onLogin() {
    this.dialogRef.close(this.dto);
  }

  closeModal() {
    this.dialogRef.close(false);
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKey(event: KeyboardEvent) {
    event.preventDefault();
    this.onLogin();
  }
}
