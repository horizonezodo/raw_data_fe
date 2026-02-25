import { InterestProcessService } from '../../../services/interest-process.service';
import { CommonService } from '../../../services/common.service';
import { Common } from '@/interfaces/common.interface';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import {
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  LayoutSidebarDynamicComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService
} from '@epas/core';
import { map, catchError, Observable, of } from 'rxjs';
import { InterestDetailDto, LnmCfgIntRateDTO } from '@/interfaces/interest-process.interface';
import { MatDialog } from '@angular/material/dialog';
import { DetailInterestProcessComponent } from './init/detail-interest-process.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-interest-process',
  imports: [
    TitleFlexComponent,
    LayoutSidebarDynamicComponent,
    MatCheckboxModule,
    MatIconModule,
    TbBeComponent,
    BtnComponent
  ],
  templateUrl: './interest-process.component.html',
})
export class InterestProcessComponent implements OnInit {

  private readonly commonService = inject(CommonService);
  private readonly interestProcessService = inject(InterestProcessService);
  private readonly ts = inject(ToastService)
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);


  title: string = 'Danh mục';
  subtitle: string = 'Danh sách lãi suất';
  listInterestType: Common[] = [];
  listSeletectedInterestType: string[] = [];
  areasExpandedInterest: boolean = true;
  isLoading: boolean = false;
  tableData: LnmCfgIntRateDTO[] = [];
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  keyword: string = '';
  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbbeConfig[] = [
    { key: 'interestRateCode', label: 'Mã lãi suất' },
    { key: 'interestRateName', label: 'Tên lãi suất' },
    { key: 'commonName', label: 'Loại lãi suất' },
    { key: 'currencyCode', label: 'Loại tiền tệ' },
    { key: 'statusName', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: LnmCfgIntRateDTO) => this.openEditModel(row),
    },
    {
      type: 'delete',
      onClick: (row: LnmCfgIntRateDTO) => this.openConfirmDelete(row),
    },
  ];


  ngOnInit(): void {
    this.loadCommonByParentCode('CM057').subscribe((data) => {
      const mapped = data.map(c => ({
        ...c,
        isChecked: true
      }));
      const codes = mapped.map(c => c.commonCode);
      this.listInterestType = mapped;
      this.listSeletectedInterestType = codes;
      this.loadData();
    });


  }

  loadCommonByParentCode(commTypeCode: string): Observable<any[]> {
    return this.commonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  isAllChildChecked(list: Common[]) {
    return list.every(i => i.isChecked);
  }

  onToggleAllChild(list: Common[], checked: boolean) {
    for (const i of list) {
      i.isChecked = checked;
    }

    this.listSeletectedInterestType = list.filter(g => g.isChecked).map(g => g.commonCode);
    this.loadData();
  }

  onChildChecked(item: Common, checked: boolean) {
    item.isChecked = checked;
    this.listSeletectedInterestType = this.listInterestType.filter(g => g.isChecked).map(g => g.commonCode);
    this.loadData();
  }

  toggleAreasExpand() {
    this.areasExpandedInterest = !this.areasExpandedInterest;
  }

  loadData() {
    this.isLoading = true;
    const pageable = { page: this.currentPage, size: this.pageSize };
    this.interestProcessService.AllData(pageable, this.keyword, this.listSeletectedInterestType).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.status === 200) {
          this.tableData = res.data.content || [];
          this.totalItems = res.data.totalElements || 0;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.ts.showError(err.message || err.error.message
        );
      }
    });
  }

  openConfirmDelete(row: LnmCfgIntRateDTO) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.delete(row);
        }
      },
    });
  }

  delete(row: LnmCfgIntRateDTO) {
    this.interestProcessService.delete(row.id).subscribe({
      next: () => {
        this.loadData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.ts.showError(err.error.message, "ERROR");
        this.cdr.detectChanges();
      }
    })
  }

  openEditModel(row: LnmCfgIntRateDTO) {
    const queryParams = {
      layout: false,
      id: row.id
    };

    this.router.navigate(['loan/interest-process/adjust/init'], { queryParams });
  }

  openView(row: LnmCfgIntRateDTO) {
    const queryParams = {
      id: row.id,
    };

    this.router.navigate(['loan/interest-process/info/detail'], { queryParams });
  }

  onSearchChange(dataSearch: SearchChangedEvent) {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  onAdd() {
    const queryParams = {
      layout: false,
    };

    this.router.navigate(['loan/interest-process/register/init'], { queryParams });
  }

  openModal(data?: InterestDetailDto, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(DetailInterestProcessComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        this.pageSize = 10;
        this.currentPage = 0;
        this.loadData();
      },
    });
  }

  onExportExcel(): void {
    this.interestProcessService.exportExcel().subscribe({
      next: (blob: Blob) => {
        const url = globalThis.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'Danh_sach_lai_suat.xlsx';
        a.click();

        globalThis.URL.revokeObjectURL(url);
      },
      error: () => {
        this.ts.showError('Xuất Excel thất bại');
      },
    });
  }
}
