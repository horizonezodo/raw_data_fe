import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { AddCardDealingRulesComponent } from './add-card-dealing-rules/add-card-dealing-rules.component';
import { ComCfgRule } from '@/interfaces/com-cfg-rule.interface';
import { ComCfgRuleService } from '@/services/com-cfg-rule.service';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'lib-card-dealing-rules',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatPaginatorModule,
    TitleFlexComponent,
    BtnComponent,
    TbBeComponent,
  ],
  templateUrl: './card-dealing-rules.component.html',
  styleUrls: ['./card-dealing-rules.component.scss'],
})
export class CardDealingRulesComponent implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly ruleService = inject(ComCfgRuleService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  formSearch!: FormGroup;
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  ruleData: ComCfgRule[] = [];

  title = 'Quản lý rule chia bài';
  subtitle = 'Danh sách rule chia bài';
  searchFilter = {
    keyword: '',
    page: 0,
    size: 10,
    sortBy: 'modifiedDate',
    sortDirection: 'desc',
  };

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'ruleCode', label: 'Mã rule chia bài' },
    { key: 'ruleName', label: 'Tên rule chia bài' },
    { key: 'parentCode', label: 'Mã rule cấp cha' },
  ];

  actions: ActionTbbeConfig[] = [
    { type: 'view', onClick: (row: ComCfgRule) => this.openModal(row, Action.VIEW) },
    { type: 'edit', onClick: (row: ComCfgRule) => this.openModal(row, Action.EDIT) },
    { type: 'delete', onClick: (row: ComCfgRule) => this.openConfirmDelete(row) },
  ];

  private readonly destroyed$ = new ReplaySubject<false>(1);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  private initForm() {
    this.formSearch = this.fb.group({
      keyword: [''],
      ruleCode: [''],
      ruleName: [''],
      parentCode: [''],
    });
  }

  private buildFilter(): any {
    const searchValue = this.formSearch?.value;

    return {
      ruleCode: searchValue?.ruleCode || '',
      ruleName: searchValue?.ruleName || '',
      parentCode: searchValue?.parentCode || '',
      keyword: this.searchFilter.keyword,
      page: this.searchFilter.page,
      size: this.searchFilter.size,
      sortBy: this.searchFilter.sortBy,
      sortDirection: this.searchFilter.sortDirection,
      orgCode: '',
      userId: '',
      userIds: [],
    };
  }

  loadData() {
    this.ruleService
      .searchAll(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.ruleData = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  openModal(data?: ComCfgRule, action?: string) {
    const sizeModal = MODAL_SIZE.FULL_SCREEN;
    const dialogRef = this.dialog.open(AddCardDealingRulesComponent, {
      data: { data, action },
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.currentPage = 0;
          this.loadData();
        }
      },
    });
  }

  onSearchData(event: SearchChangedEvent) {
    this.searchFilter.keyword = event.searchTerm ?? '';
    this.searchFilter.page = 0;
    this.searchFilter.size = event.paginator.pageSize;

    this.loadData();
  }

  openConfirmDelete(row: ComCfgRule) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) this.deleteData(row);
      },
    });
  }

  deleteData(row: ComCfgRule) {
    if (!row.ruleCode) return;

    this.ruleService
      .delete(String(row.ruleCode))
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          if (this.ruleData.length === 1 && this.searchFilter.page > 0) {
            this.searchFilter.page--;
          }
          this.loadData();
          this.toastService.showSuccess('Xóa thành công', 'Success');
        },
        error: (e) => this.toastService.showError(e.error.message, 'Failure'),
      });
  }

  downloadExcel(event: boolean) {
    if (!event) return;
    const searchValue = this.buildFilter();
    searchValue.label = this.columns.map((col) => col.label);
    const fileName = 'rule_chia_bai';

    this.ruleService.downloadExcel(searchValue, fileName).subscribe({
      next: (res) => {
        const blob = res.body as Blob;
        this.saveFile(blob, fileName.concat('.xlsx'));
      },
      error: (e) => {
        console.error(e);
        this.toastService.showError(e.error.message, 'Failure');
      },
    });
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }
}
