import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Action, Columns, OptionTable, ToastService, SearchFilter, PageableRequest } from '@mfe/service-common';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatPaginator } from "@angular/material/paginator";
import { AddCardDealingRulesComponent } from './add-card-dealing-rules/add-card-dealing-rules.component';
import { ComCfgRule, ComCfgRuleService } from 'data-access';
import { ActionTbbeConfig, ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
@Component({
  selector: 'lib-card-dealing-rules',
  templateUrl: './card-dealing-rules.component.html',
  styleUrls: ['./card-dealing-rules.component.scss'],
})
export class CardDealingRulesComponent implements OnInit, OnDestroy {

  formSearch: FormGroup;
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  searchMode: 'basic' | 'all' = 'basic';
  keySearch: string;
  pageSizes = [5, 10, 25, 100];
  ruleData: ComCfgRule[] = [];
  pageable: PageableRequest;

  title = 'Quản lý rule chia bài';
  subtitle = "Danh sách  rule chia bài"
  searchFilter = new SearchFilter();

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
    { key: 'parentCode', label: 'Mã rule cấp cha' }
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'view',
      onClick: (row: ComCfgRule) => this.openModal(row, Action.VIEW),
    },
    {
      type: 'edit',
      onClick: (row: ComCfgRule) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ComCfgRule) => this.openConfirmDelete(row),
    },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  constructor(private dialog: MatDialog,
    private ruleService: ComCfgRuleService,
    private toastService: ToastService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef) {
  }

  initForm() {
    this.formSearch = this.fb.group({
      keyword: [''],
      ruleCode: [''],
      ruleName: [''],
      parentCode: ['']
    });
  };

  private filter(): ComCfgRule {
    const searchValue = this.formSearch?.value;
    return {
      ruleCode: searchValue?.ruleCode ? searchValue?.ruleCode : '',
      ruleName: searchValue?.ruleName ? searchValue?.ruleName : '',
      parentCode: searchValue?.parentCode ? searchValue?.parentCode : '',
      pageable: {
        page: this.currentPage,
        size: this.pageSize
      },
      orgCode: '',
      userId: '',
      userIds: [],
    };
  }


  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  loadData(event?: any) {
    this.searchFilter.filter = this.keySearch;
    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize
    };

    this.ruleService.searchAll(this.searchFilter).pipe(takeUntil(this.destroyed$))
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
        }
      });
  };

  openModal(data?: ComCfgRule, action?: string) {
    const sizeModal = MODAL_SIZE.FULL_SCREEN;
    const dialogRef = this.dialog.open(AddCardDealingRulesComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
      maxWidth: sizeModal.maxWidth,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.currentPage = 0;
          this.loadData();
        }
      }
    });
  };

  onSearchData(dataSearch: SearchChangedEvent) {
    this.currentPage = 0;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keySearch = dataSearch.searchTerm;
    this.loadData();
  }

  openConfirmDelete(row: ComCfgRule) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      }
    });
  };

  deleteData(row: ComCfgRule) {
    if (row.ruleCode) {
      this.ruleService.delete(String(row.ruleCode)).pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.loadData();
            this.toastService.showSuccess('Xóa thành công', 'Success');
          },
          error: (e) => {
            this.toastService.showError(e.error.message, 'Failure');
          }
        });
    }
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col => col.label));
      const fileName = 'rule_chia_bai';
      this.ruleService.downloadExcel(searchValue, fileName).subscribe({
        next: (res) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (e) => {
          console.error(e);
          this.toastService.showError(e.error.message, 'Failure');
        }
      });
    }
  }

  // onSearchAll(filter: string, firstTime?: boolean) {
  //   if(filter === ''){
  //     this.onSearch();
  //   }else if(this.formSearch && filter){
  //     if(firstTime){
  //       this.currentPage = 0;
  //     }  
  //       this.keySearch = filter;
  //       const search = this.filter();
  //       search.filter = filter;
  //       search.pageable = {
  //         page: this.currentPage,
  //         size: this.pageSize
  //       };
  //       this.ruleService.searchAllData(search).pipe(takeUntil(this.destroyed$))
  //         .subscribe({
  //           next: (res) => {
  //             this.ruleData = res.data.content;
  //             this.totalItems = res.data.totalElements;
  //             this.isLoading = false;
  //             this.cdr.detectChanges();
  //           },
  //           error: (e) => {
  //             this.toastService.showError(e.error.message, 'Failure');
  //             this.isLoading = false;
  //             this.cdr.detectChanges();
  //           }
  //         });
  //     }else {
  //       if(firstTime){
  //         this.currentPage = 0;
  //       }
  //       this.searchMode = 'all'
  //       this.searchFilter.filter = filter;
  //       this.keySearch = filter;
  //       this.searchFilter.pageable = {
  //         page: this.currentPage,
  //         size: this.pageSize
  //       };
  //       this.ruleService.searchAll(this.searchFilter).pipe(takeUntil(this.destroyed$))
  //         .subscribe({
  //           next: (res) => {
  //             this.ruleData = res.data.content;
  //             this.totalItems = res.data.totalElements;
  //             this.isLoading = false;
  //             this.cdr.detectChanges();
  //           },
  //           error: (e) => {
  //             this.toastService.showError(e.error.message, 'Failure');
  //             this.isLoading = false;
  //             this.cdr.detectChanges();
  //           }
  //         });
  //     }
  // }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  onRefresh() {
    this.formSearch.reset();
    this.currentPage = 0;
    this.loadData();
  }

  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

}
