import {ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup} from "@angular/forms";
import {Action, Columns, OptionTable, SearchFilter, ToastService} from "@mfe/service-common";
import {MatDialog} from "@angular/material/dialog";
import {Subscriber, SubscriberSearch, SubscriberService, ZnsTemplate} from "mfe-zalo/data-access";
import {ReplaySubject, takeUntil} from "rxjs";
import {MODAL_SIZE} from "regex";
import {SubscriberDetailComponent} from "./subscriber-detail/subscriber-detail.component";
import {ConfirmDialogComponent} from "confirm-dialog";


@Component({
    selector: 'lib-subscriber',
    templateUrl: './subscriber.component.html',
    styleUrls: ['./subscriber.component.scss']
})
export class SubscriberComponent implements OnInit, OnDestroy {
    @ViewChild('myInput') myInputElementRef: ElementRef;
    title = "Thuê bao"
    subtitle = "Danh sách thuê bao"
    formSearch: FormGroup;
    data: Subscriber[];
    pageSize: number = 10;
    currentPage: number = 0;
    totalItems: number = 0;
    isLoading = true;
    searchFilter = new SearchFilter();
    listTenGoiDvu: { name: string; value: string }[] = [{name: 'Tất cả', value: ''}];
    listTThaiNvu: { name: string; value: string }[] = [{name: 'Tất cả', value: ''}];
    private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
    options: OptionTable =
        {
            sort: true,
            paginator: true,
            selectAll: false,
            selectOne: false,
            add: true,
            download: true,
            deleteAll: false,
            search: true,
            actionDropdown: [
                {
                    label: 'Xem',
                    icon: 'visibility',
                    color: 'primary',
                    onClick: (row: Subscriber) => this.openModal(row, Action.VIEW)
                },
                {
                    label: 'Chỉnh sửa',
                    icon: 'edit',
                    color: 'primary',
                    onClick: (row: Subscriber) => this.openModal(row, Action.EDIT)
                },
                {
                    label: 'Xóa',
                    icon: 'delete',
                    color: 'warn',
                    onClick: (row: Subscriber) => this.openConfirmDelete(row)
                },
                {
                    label: 'Ngưng hoạt động',
                    icon: 'pause',
                    color: 'accent',
                    onClick: (row: Subscriber) => this.onStop(row)
                },
            ]
        };


    columns: Columns[] =
        [
            {name: 'maDvi', label: 'Mã đơn vị'},
            {name: 'zoaId', label: 'ZOA ID'},
            {name: 'tenDvi', label: 'Tên đơn vị'},
            {name: 'maGoiDvu', label: 'Gói dịch vụ'},
            {name: 'tenGoiDvu', label: 'Tên gói dịch vụ'},
            {name: 'ngayDky', label: 'Ngày đăng ký', type: 'text-date', format: 'dd/MM/yyyy'},
            {name: 'ngayHetHluc', label: 'Ngày hết hạn', type: 'text-date', format: 'dd/MM/yyyy'},
            {name: 'tthaiNvu', label: 'Trạng thái'},
        ];

    constructor(private fb: FormBuilder,
                private dialog: MatDialog,
                private sb: SubscriberService,
                private cdr: ChangeDetectorRef,
                private toastService: ToastService) {
    }

    ngOnInit() {
        this.initForm();
        this.onSearch();
        this.getTenGoiDvu();
        this.getTenTThaiNvu();
    }


    initForm() {
        this.formSearch = this.fb.group({
            maGoiDvu: [this.listTenGoiDvu[0]],
            tthaiNvu: [this.listTThaiNvu[0]],
            tuNgayDky: [''],
            denNgayDky: [''],
            tuNgayHetHluc: [''],
            ngayHetHluc: ['']
        });
    };


    getTenGoiDvu() {
        this.sb.listTenGoiDvu().subscribe({
            next: (res: any) => {
                if (res.status === 200 && res.data) {
                    const data = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                    this.listTenGoiDvu = [{name: 'Tất cả', value: ''}, ...data];
                }
            },
            error: (err: any) => {
                this.toastService.showError("Lỗi lấy tên gói dịch vụ", "ERRORS")
                console.error("Lỗi lấy tên gói dịch vụ", err);
            }
        });
    }


    getTenTThaiNvu() {
        this.sb.listTThaiNvu().subscribe({
            next: (res: any) => {
                if (res.status === 200 && res.data) {
                    const data = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                    this.listTThaiNvu = [{name: 'Tất cả', value: ''}, ...data];
                }
            },
            error: (err: any) => {
                console.error("Lỗi lấy tên gói dịch v", err);
            }
        });
    }


    private filter(): SubscriberSearch {
        const searchValue = this.formSearch?.value;
        return {
            maGoiDvu: this.maGoiDvuSearch(searchValue.maGoiDvu),
            tthaiNvu: this.tthaiNvuSearch(searchValue.tthaiNvu),
            tuNgayDky: searchValue.tuNgayDky?.replace(/-/g, '') || '',
            denNgayDky: searchValue.denNgayDky?.replace(/-/g, '') || '',
            tuNgayHetHluc: searchValue.tuNgayHetHluc?.replace(/-/g, '') || '',
            ngayHetHluc: searchValue.ngayHetHluc?.replace(/-/g, '') || '',
            pageable: {
                page: this.currentPage,
                size: this.pageSize
            }
        };
    }


    onSearch() {
        const search = this.filter();
        this.sb.findAll(search).subscribe({
            next: (res: any) => {
                this.data = res.data.content;
                this.totalItems = res.data.totalElements;
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        })
    }

    onSearchAll(filter: string) {
        this.searchFilter.filter = filter;
        this.searchFilter.pageable = {
            page: this.currentPage,
            size: this.pageSize
        };
        this.sb.searchAll(this.searchFilter).pipe(takeUntil(this.destroyed$))
            .subscribe({
                next: (res: any) => {
                    this.data = res.data.content;
                    this.totalItems = res.data.totalElements;
                    this.isLoading = false;
                    this.cdr.detectChanges();
                },
                error: () => {
                    this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
                    this.isLoading = false;
                    this.cdr.detectChanges();
                }
            });
    }

    onRefresh() {
        this.formSearch.reset();
        this.onSearch();
    }

    downloadExcel(event: boolean) {
        if (event) {
            const searchValue = this.filter();
            searchValue.label = this.columns.map((col => col.label));
            const fileName = 'Danh sách thuê bao';
            this.sb.downloadExcel(searchValue, fileName).subscribe({
                next: (res: any) => {
                    const blob = res.body as Blob;
                    this.saveFile(blob, fileName.concat('.xlsx'));
                },
                error: (e: any) => {
                    console.error(e);
                    this.toastService.showError('Lỗi tải file', 'Errors');
                }
            });
        }
    }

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


    openModal(data?: any, action?: string) {
        const sizeModal = MODAL_SIZE.MEDIUM;
        const dialogRef = this.dialog.open(SubscriberDetailComponent, {
            data: {data, action: action},
            panelClass: 'custom-modal',
            width: '45vw',
            height: sizeModal.height

        });
        dialogRef.afterClosed().subscribe({
            next: (res) => {
                if (res) {
                    this.onSearch();
                }
            }
        });
    };

    openConfirmDelete(row: Subscriber) {
        const sizeModal = MODAL_SIZE.XS;
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            width: sizeModal.width,
            height: sizeModal.height
        });
        dialogRef.afterClosed().subscribe({
            next: (res: any) => {
                if (res) {
                    if (row.tthaiNvu == 'DSD') {
                        this.toastService.showWarning('Không thể xóa thuê bao đang sử dụng ', 'Warring');
                        return
                    }
                    this.deleteItem(row.maThueBao)
                }
            }
        });
    };

    deleteItem(maThueBao: string): void {
        this.sb.delete(maThueBao)
            .subscribe({
                next: () => {
                    this.onSearch();
                    this.toastService.showSuccess('Xóa thành công', 'Success');

                },
                error: () => {
                    this.toastService.showError('Xóa thất bại', 'Errors');
                }
            });
    }

    onStop(row: Subscriber) {
        if (row) {
            this.sb.stop(row.maThueBao).pipe(takeUntil(this.destroyed$))
                .subscribe({
                    next: () => {
                        this.onSearch();
                        this.toastService.showSuccess('Ngừng hoạt động thành công', 'Success');

                    },
                    error: () => {
                        this.toastService.showError('Ngừng hoạt động thất bại', 'Error');
                    }
                });
        }
    }

    onPageChange(event: any) {
        this.currentPage = (event.pageIndex) * 10;
        this.pageSize = event.pageSize;
        this.onSearch();
    }


    maGoiDvuSearch(maGoiDvu: any): any {
        if (maGoiDvu?.value == '' || maGoiDvu == '') {
            return ''
        } else {
            return maGoiDvu
        }
    }

    tthaiNvuSearch(ttNvu: any): any {
        if (ttNvu?.value == '' || ttNvu == '') {
            return ''
        } else {
            return ttNvu
        }
    }

    ngOnDestroy() {
        this.destroyed$.complete();
        this.destroyed$.unsubscribe();
    }

}
