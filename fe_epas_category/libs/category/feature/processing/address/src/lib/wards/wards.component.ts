// import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
// import { FormBuilder, FormGroup } from '@angular/forms';
// import { Ward, WardService } from 'data-access';
// import {
//   Action,
//   Columns,
//   OptionTable,
//   SearchFilter,
//   ToastService,
// } from '@mfe/service-common';
// import { ReplaySubject, takeUntil } from 'rxjs';
// import { MatDialog } from '@angular/material/dialog';
// import { MODAL_SIZE } from 'regex';
// import { ConfirmDialogComponent } from 'confirm-dialog';
// import { WardDetailComponent } from './wards-detail/ward-detail.component';

// @Component({
//   selector: 'lib-wards',
//   templateUrl: './wards.component.html',
//   styleUrls: ['./wards.component.scss'],
// })
// export class WardsComponent implements OnInit, OnDestroy {
//   formSearch: FormGroup;
//   readonly pageSizes = [5, 10, 25, 100];
//   pageSize: number = 10;
//   currentPage: number = 0;
//   totalItems: number = 0;
//   isLoading = true;
//   wardData: Ward[] = [];
//   title = 'Xã | Phường';
//   subtitle = 'Thông tin Xã | Phường';
//   searchFilter = new SearchFilter();
//   options: OptionTable = {
//     sort: true,
//     paginator: true,
//     selectAll: false,
//     selectOne: false,
//     add: true,
//     download: true,
//     deleteAll: false,
//     action: [
//       {
//         icon: 'remove_red_eye',
//         color: 'primary',
//         onClick: (row: Ward) => this.openModal(row, Action.VIEW),
//       },
//       {
//         icon: 'edit',
//         color: 'primary',
//         onClick: (row: Ward) => this.openModal(row, Action.EDIT),
//       },
//       {
//         icon: 'delete',
//         color: 'warn',
//         onClick: (row: Ward) => this.openConfirmDelete(row),
//       },
//     ],
//   };

//   columns: Columns[] = [
//     { name: 'countryCode', label: 'Mã quốc gia' },
//     { name: 'provinceCode', label: 'Mã tỉnh thành' },
//     { name: 'districtCode', label: 'Mã quận | huyện' },
//     { name: 'wardCode', label: 'Mã xã | phường' },
//     { name: 'wardName', label: 'Tên xã | phường' },
//     { name: 'shortName', label: 'Tên viết tắt' },
//   ];

//   private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

//   constructor(
//     private dialog: MatDialog,
//     private wardsService: WardService,
//     private toastService: ToastService,
//     private fb: FormBuilder,
//     private cdr: ChangeDetectorRef
//   ) {}

//   ngOnInit() {
//     this.onSearch();
//     this.initForm();
//   }

//   initForm() {
//     this.formSearch = this.fb.group({
//       filter: [''],
//       countryCode: [''],
//       provinceCode: [''],
//       districtCode: [''],
//       wardCode: [''],
//       wardName: [''],
//       shortName: [''],
//     });
//   }

//   private filter(): Ward {
//     const searchValue = this.formSearch?.value;
//     return {
//       // filter: searchValue?.filter ? searchValue?.filter : '',
//       countryCode: searchValue?.countryCode ? searchValue?.countryCode : '',
//       provinceCode: searchValue?.provinceCode ? searchValue?.provinceCode : '',
//       districtCode: searchValue?.districtCode ? searchValue?.districtCode : '',
//       wardCode: searchValue?.wardCode ? searchValue?.wardCode : '',
//       wardName: searchValue?.wardName ? searchValue?.wardName : '',
//       shortName: searchValue?.shortName ? searchValue?.shortName : '',
//       pageable: {
//         page: this.currentPage,
//         size: this.pageSize,
//       },
//     };
//   }

//   onSearch() {
//     const search = this.filter();
//     this.wardsService
//       .findAll(search)
//       .pipe(takeUntil(this.destroyed$))
//       .subscribe({
//         next: (res) => {
//           this.wardData = res.data.content;
//           this.totalItems = res.data.totalElements;
//           this.isLoading = false;
//           this.cdr.detectChanges();
//         },
//         error: () => {
//           this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
//           this.isLoading = false;
//           this.cdr.detectChanges();
//         },
//       });
//   }

//   onSearchAll(filter: string) {
//     this.searchFilter.filter = filter;
//     this.searchFilter.pageable = {
//       page: this.currentPage,
//       size: this.pageSize,
//     };
//     this.wardsService
//       .searchAll(this.searchFilter)
//       .pipe(takeUntil(this.destroyed$))
//       .subscribe({
//         next: (res) => {
//           this.wardData = res.data.content;
//           this.totalItems = res.data.totalElements;
//           this.isLoading = false;
//           this.cdr.detectChanges();
//         },
//         error: () => {
//           this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
//           this.isLoading = false;
//           this.cdr.detectChanges();
//         },
//       });
//   }

//   onRefresh() {
//     this.formSearch.reset();
//     this.onSearch();
//   }

//   openModal(data?: Ward, action?: string) {
//     const sizeModal = MODAL_SIZE.MEDIUM;
//     const dialogRef = this.dialog.open(WardDetailComponent, {
//       data: { data, action: action },
//       width: sizeModal.width,
//       height: sizeModal.height,
//     });
//     dialogRef.afterClosed().subscribe({
//       next: (res) => {
//         if (res) {
//           this.onSearch();
//         }
//       },
//     });
//   }

//   openConfirmDelete(row: Ward) {
//     const sizeModal = MODAL_SIZE.XS;
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: sizeModal.width,
//       height: sizeModal.height,
//     });
//     dialogRef.afterClosed().subscribe({
//       next: (res) => {
//         if (res) {
//           this.deleteData(row);
//         }
//       },
//     });
//   }

//   deleteData(row: Ward) {
//     if (row.id) {
//       this.wardsService
//         .delete(row.id)
//         .pipe(takeUntil(this.destroyed$))
//         .subscribe({
//           next: () => {
//             this.onSearch();
//             this.toastService.showSuccess('Xóa thành công', 'Success');
//           },
//           error: () => {
//             this.toastService.showError('Xóa thất bại', 'Errors');
//           },
//         });
//     }
//   }

//   downloadExcel(event: boolean) {
//     if (event) {
//       const searchValue = this.filter();
//       searchValue.label = this.columns.map((col) => col.label);
//       const fileName = 'Xa_Phuong';
//       this.wardsService.downloadExcel(searchValue, fileName).subscribe({
//         next: (res) => {
//           const blob = res.body as Blob;
//           this.saveFile(blob, fileName.concat('.xlsx'));
//         },
//         error: (e) => {
//           console.error(e);
//           this.toastService.showError('Lỗi tải file', 'Errors');
//         },
//       });
//     }
//   }

//   private saveFile(blob: Blob, fileName: string) {
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = fileName;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     window.URL.revokeObjectURL(url);
//   }

//   onPageChange(event: any) {
//     this.currentPage = event.pageIndex * 10;
//     this.pageSize = event.pageSize;
//     if (this.searchFilter.filter) {
//       this.onSearchAll(this.searchFilter.filter);
//     } else {
//       this.onSearch();
//     }
//   }

//   ngOnDestroy() {
//     this.destroyed$.complete();
//     this.destroyed$.unsubscribe();
//   }
// }
