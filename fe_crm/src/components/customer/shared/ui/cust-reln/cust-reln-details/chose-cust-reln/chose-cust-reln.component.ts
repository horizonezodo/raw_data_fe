import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import {
  BtnComponent,
  TbBeComponent,
  TbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  PageResponse,
  Action,
} from '@epas/core';
import { CustRelnDetailDto } from '@/interfaces/customer-info.interface';
import { CustomerInfoService } from '@/services/customer-info.service';

@Component({
  selector: 'app-chose-cust-reln',
  imports: [BtnComponent, TbBeComponent],
  templateUrl: './chose-cust-reln.component.html',
})
export class ChoseCustRelnComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<ChoseCustRelnComponent>);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly custInfoService = inject(CustomerInfoService);

  selectedCustomer: CustRelnDetailDto | null = null;
  dataTable: CustRelnDetailDto[] = [];
  isLoading = false;
  totalItems = 0;
  pageIndex = 0;
  pageSize = 10;
  keyword = '';

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'customerCode', label: 'Mã khách hàng', type: 'text' },
    { key: 'customerName', label: 'Tên khách hàng', type: 'text' },
    { key: 'address', label: 'Địa chỉ', type: 'text' },
    { key: 'mobileNumber', label: 'Số di động', type: 'text' },
    { key: 'identificationId', label: 'CCCD', type: 'text' },
  ];

  ngOnInit(): void {
    console.log('isViewMode', this.dialogData);
    // Disable selection và search khi VIEW mode
    if (this.isViewMode) {
      this.tbConfig.select = false;
      this.tbConfig.search = false;
    }
    this.loadData();
  }

  get isViewMode(): boolean {
    return this.dialogData?.action === Action.VIEW;
  }

  get title() {
    if (this.dialogData?.action === Action.VIEW) {
      return 'Xem thông tin người có liên quan';
    } else if (this.dialogData?.action === Action.ADD) {
      return 'Thêm thông tin người có liên quan';
    } else if (this.dialogData?.action === Action.EDIT) {
      return 'Sửa thông tin người có liên quan';
    } else {
      return 'Chọn khách hàng';
    }
  }

  loadData() {
    this.isLoading = true;
    this.custInfoService.getAll(this.keyword, this.pageIndex, this.pageSize).subscribe({
      next: (response: PageResponse<CustRelnDetailDto[]>) => {
        const excludeCodes = this.dialogData?.excludeCustomerCodes || [];
        this.dataTable = (response.content || []).filter(
          (item) => !excludeCodes.includes(item.customerCode),
        );
        this.totalItems = response.totalElements || 0;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading data:', error);
        this.isLoading = false;
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm;
    this.loadData();
  }

  clickSelect(rows: CustRelnDetailDto[]) {
    this.selectedCustomer = rows && rows.length > 0 ? rows[0] : null;
  }

  onSave() {
    this.dialogRef.close(this.selectedCustomer);
  }

  onClose() {
    this.dialogRef.close();
  }
}
