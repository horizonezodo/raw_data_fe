import {ChangeDetectorRef, Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {ZnsTemplate, ZnsTemplateDetail, ZnsTemplateService} from "mfe-zalo/data-access";
import {FormGroup} from "@angular/forms";
import {Columns, DataDialog, OptionTable, SearchFilter, ToastService} from "@mfe/service-common";
import {ReplaySubject, takeUntil} from "rxjs";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {SelectionModel} from "@angular/cdk/collections";

@Component({
  selector: 'lib-zns-template-available',
  templateUrl: './zns-template-available.component.html',
  styleUrls: ['./zns-template-available.component.scss'],
})
export class ZnsTemplateAvailableComponent implements OnInit, OnDestroy{
  title = 'Danh sách mẫu ZNS';
  subtitle = 'Danh sách mẫu ZNS';
  isLoading = true;
  data: ZnsTemplate[] = [];
  item: ZnsTemplate;
  formSearch: FormGroup;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  selection = new SelectionModel<ZnsTemplateAvailableComponent>(false, []);

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: true,
    add: true,
    download: false,
    deleteAll: true,
    search: true,
  };
  columns: Columns[] = [
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'zoaId', label: 'ZOA ID' },
    { name: 'maMau', label: 'Mã mẫu ZNS' },
    { name: 'tenMau', label: 'Tên mẫu ZNS' },
    { name: 'loaiZns', label: 'Loại nội dung mẫu' },
    { name: 'maCluongMau', label: 'Chất lượng gửi tin' },
    { name: 'donGia', label: 'Đơn giá' },
    { name: 'tthaiZns', label: 'Trạng thái Zalo' },
  ];
  constructor(
      private znsTemplateService: ZnsTemplateService,
      private cdr: ChangeDetectorRef,
      private ts: ToastService,
      private dialogRef: MatDialogRef<ZnsTemplateAvailableComponent>,
      @Inject(MAT_DIALOG_DATA) public zns: DataDialog<any>
  ) {}

  ngOnInit() {
    this.onSearchAll('')

  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };
    this.znsTemplateService
        .searchAll(this.searchFilter)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => {
            this.data = res.data.content;
            this.totalItems = res.data.totalElements;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.ts.showError('Lỗi tải dữ liệu', 'Errors');
            this.isLoading = false;
            this.cdr.detectChanges();
          },
        });
  }

  onSelectRow(item: ZnsTemplate) {
    this.item = item;
  }

  onAdd() {
    this.dialogRef.close(this.item);
  }

  closeModal() {
    this.dialogRef.close(false);
  }



  onPageChange(event: any) {
    this.currentPage = event.pageIndex * 10;
    this.pageSize = event.pageSize;
    // this.onSearch();
  }


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
