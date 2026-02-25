import { CrmCfgProjectTypeTemplate } from '@/interfaces/crm-cfg-project-type-template.interface';
import { CrmCfgProjectTypeTemplateService } from '@/services/crm-cfg-project-type-template.service';
import { ChangeDetectorRef, Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import {
  ColumnsTbbeConfig,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
  BtnComponent,
  Action,
} from '@epas/core';
import { ReplaySubject, takeUntil } from 'rxjs';
import { TemplatePopupComponent } from './template-popup/template-popup.component';
import { MatDialog } from '@angular/material/dialog';
import { CrmCfgProjectType } from '@/interfaces/crm-cfg-project-type.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-template-mapping',
  imports: [TbBeComponent, TitleFlexComponent, BtnComponent, CommonModule],
  templateUrl: './template-mapping.component.html',
})
export class TemplateMappingComponent implements OnInit,OnDestroy{
  @Input() projectTypeCode!: string;
  @Input() projectTypeDetail!: CrmCfgProjectType;
  @Input() action!: string;
  title: string = 'Danh sách mẫu biểu';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  projectTypeTemplates!: CrmCfgProjectTypeTemplate[];
  projectTypeTemplatesSelect!: CrmCfgProjectTypeTemplate[];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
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
  private readonly projectTypeTemplateService = inject(CrmCfgProjectTypeTemplateService);
  private readonly dialog = inject(MatDialog);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      projectTypeCode: this.projectTypeCode,
      size: this.pageSize,
      sort: ',asc',
    };
    this.filter = this.searchTerm;

    this.projectTypeTemplateService.searchAll(params).subscribe({
      next: (res) => {
        this.projectTypeTemplates = res.data.content;
        this.totalElements = res.data.totalElements;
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

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(TemplatePopupComponent, {
      ...MODAL_SIZE.MEDIUM,
      data: { data: this.projectTypeTemplates, action: action },
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const items: CrmCfgProjectTypeTemplate[] = res.data.map(
            (item: CrmCfgProjectTypeTemplate) => ({
              fileName: item.fileName,
              templateCode: item.templateCode,
            }),
          );

          this.projectTypeTemplates = items;
        }
      },
    });
  }

  create(projectTypeCode: string, data: CrmCfgProjectTypeTemplate[]) {
    this.projectTypeTemplateService
      .create(projectTypeCode, data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
         
        },
        error: () => {
          this.toastService.showError('Lỗi tạo dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
  update(projectTypeCode: string, data: CrmCfgProjectTypeTemplate[]) {
    this.projectTypeTemplateService
      .update(projectTypeCode, data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
         
        },
        error: () => {
          this.toastService.showError('Lỗi sửa dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  onSave(projectTypeCode: string, data: CrmCfgProjectTypeTemplate[]) {
    if (this.action === Action.EDIT) {
      this.update(projectTypeCode, data);
    } else {
      this.create(projectTypeCode, data);
    }
  }

  ngOnInit(): void {
    this.getData();
    if (this.action === Action.VIEW) {
      this.tbConfig.select = false;
    }
  }

  clickSelect(data: any[]) {
    this.projectTypeTemplatesSelect = [];
    for (const item of data) {
      this.projectTypeTemplatesSelect.push(item);
    }
  }

  deleteItem() {
    const selectedCodes = new Set(this.projectTypeTemplatesSelect.map((item) => item.templateCode));

    this.projectTypeTemplates = this.projectTypeTemplates.filter(
      (item) => !selectedCodes.has(item.templateCode),
    );
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
