import { ComCfgTemplate } from '@/interfaces/crm-common.interface';
import { CrmCommonService } from '@/services/crm-common.service';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  TbbeConfig,
  TbBeComponent,
  ColumnsTbbeConfig,
  ToastService,
  SearchChangedEvent,
  TitleFlexComponent,
  BtnComponent,
} from '@epas/core';
import { ReplaySubject } from 'rxjs';

@Component({
  selector: 'app-template-popup',
  imports: [TbBeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './template-popup.component.html',
})
export class TemplatePopupComponent implements OnInit, OnDestroy {
  title: string = 'Danh sách mẫu biểu';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  templates!: ComCfgTemplate[];

  templatesSelect!: any[];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    select: true,
    nameFieldChecked: 'isSelect',
    rowActive: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'templateCode', label: 'Mã mẫu biểu' },
    { key: 'fileName', label: 'Tên mẫu biểu' },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly commonService = inject(CrmCommonService);
  private readonly dialogRef = inject(MatDialogRef<TemplatePopupComponent>);
  public readonly data = inject(MAT_DIALOG_DATA);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',asc',
    };
    this.filter = this.searchTerm;

    this.commonService.searchAllTemplate(params).subscribe({
      next: (res) => {
        this.templates = res.data.content;
        this.totalElements = res.data.totalElements;
        this.updateSelectedRows();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  filter!: string;

  ngOnInit(): void {
    this.getData();
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close({
      ok,
    });
  }

  clickSelect(data: any[]) {
    this.templatesSelect = [];
    for (const item of data) {
      this.templatesSelect.push(item);
    }
  }

  updateSelectedRows(): void {
    // Tạo Set các templateCode có trong data.data
    const dataTemplateCodes = new Set(this.data.data.map((item: any) => item.templateCode));

    // Cập nhật templates: nếu trùng với data.data thì isSelect = true
    this.templates = this.templates.map((t) => ({
      ...t,
      isSelect: dataTemplateCodes.has(t.templateCode),
    }));
  }

  onSave(ok: boolean) {
    this.dialogRef.close({
      ok,
      data: this.templatesSelect,
    });
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
