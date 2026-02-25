import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import {
  BtnComponent,
  ColumnsTbfeConfig,
  ResponseData,
  TbFeComponent,
  TbfeConfig,
} from '@epas/core';
import { CrmCommonService } from '@/services/crm-common.service';
import { ComInfAreaDto } from '@/interfaces/crm-common.interface';

@Component({
  selector: 'app-list-area',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './list-area.component.html',
})
export class ListAreaComponent implements OnInit {
  private readonly props = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ListAreaComponent>);
  private readonly commonService = inject(CrmCommonService);
  private readonly cdr = inject(ChangeDetectorRef);

  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  listAreas: ComInfAreaDto[] = [];
  pageSizes = [5, 10, 25, 100];
  preselectedField = 'active';
  keyword: string = '';
  selectedArea: ComInfAreaDto | null = null;
  orgCode: string = this.props.orgCode;

  tbConfig: TbfeConfig = {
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

  columns: ColumnsTbfeConfig[] = [
    { key: 'areaCode', label: 'Mã khu vực' },
    { key: 'areaName', label: 'Tên khu vực' },
  ];

  ngOnInit(): void {
    this.getArea();
  }

  getArea() {
    if (!this.props.orgCode) {
      return;
    }
    this.isLoading = true;
    this.commonService.getAreas(this.props.orgCode).subscribe({
      next: (res: ResponseData<ComInfAreaDto[]>) => {
        this.listAreas = res.data;
        this.totalItems = res.data.length;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  clickSelect(rows: ComInfAreaDto[]) {
    this.selectedArea = rows && rows.length > 0 ? rows[0] : null;
  }

  onSave() {
    this.dialogRef.close(this.selectedArea);
  }

  onClose() {
    this.dialogRef.close(false);
  }
}
