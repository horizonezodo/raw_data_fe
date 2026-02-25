import { Component, OnInit, OnDestroy, inject, DOCUMENT } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BtnComponent, ColumnsTbbeConfig, TbBeComponent, TbbeConfig } from '@epas/core';
import { AuthService } from '../../../services';
import { ResourceMappingDto } from '../../../models';


@Component({
  selector: 'app-transaction-branch',
  imports: [TbBeComponent, BtnComponent],
  templateUrl: './transaction-branch.component.html',
})
export class TransactionBranchComponent implements OnInit, OnDestroy {

  private readonly authService = inject(AuthService);
  private readonly document = inject(DOCUMENT);
  public readonly dialogRef = inject(MatDialogRef<TransactionBranchComponent>);
  public readonly data = inject(MAT_DIALOG_DATA);
  public dataTable: ResourceMappingDto[] = this.data.dtoMapping;
  private enterKeyHandler?: (event: KeyboardEvent) => void;

  isLoading!: false;
  dto!: ResourceMappingDto;
  preSelectedField = 'active';
  tbConfig: TbbeConfig = {
    select: true,
    selectedOne: true,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: false,
    emitOnSortChange: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'resourceCode', label: 'Mã chi nhánh' },
    { key: 'resourceName', label: 'Tên chi nhánh' },
    { key: 'activeDate', label: 'Ngày hoạt động' },
    { key: 'recordStatus', label: 'Trạng thái COB' },
  ];


  ngOnInit(): void {
    this.loadLoginInfo();
    this.enterKeyHandler = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.onLogin();
      }
    };
    this.document.addEventListener('keydown', this.enterKeyHandler);
  }

  ngOnDestroy(): void {
    if (this.enterKeyHandler) {
      this.document.removeEventListener('keydown', this.enterKeyHandler);
    }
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
}
