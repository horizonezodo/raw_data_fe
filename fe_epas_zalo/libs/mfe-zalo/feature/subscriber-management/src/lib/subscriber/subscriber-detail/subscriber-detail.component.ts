import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { Action, DataDialog, ToastService } from "@mfe/service-common";
import { ReplaySubject, takeUntil } from "rxjs";
import { Subscriber, SubscriberService } from "mfe-zalo/data-access";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
    selector: 'lib-subscriber-detail',
    templateUrl: './subscriber-detail.component.html',
    styleUrls: ['./subscriber-detail.component.scss'],
})
export class SubscriberDetailComponent implements OnInit, OnDestroy {
    data: Subscriber;
    isView: boolean;
    isEdit: boolean;
    formGroup: FormGroup;
    disable = false;
    private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
    listTenDvi: { name: string; value: string }[] = [];
    listZoaID: { name: string; value: string }[] = [];
    listGoiDvu: { name: string; value: string }[] = [];
    listDviTGian: { name: string; value: string }[] = [{ name: 'Tháng', value: 'months' }, { name: 'Ngày', value: 'days' }];
    listTThaiHDong: { name: string; value: string }[] = [{
        name: 'Đang sử dụng', value: 'DSD'
    }, { name: 'Ngừng sử dụng', value: 'NSD' }];


    constructor(private fb: FormBuilder,
        private sb: SubscriberService,
        private toastService: ToastService,
        private dialogRef: MatDialogRef<SubscriberDetailComponent>,
        @Inject(MAT_DIALOG_DATA) public subscriber: DataDialog<Subscriber>
    ) {
        if (subscriber.action == Action.VIEW) {
            this.isView = true;
        }
        if (subscriber.action == Action.EDIT) {
            this.isEdit = true;
        }
    }

    ngOnInit() {
        this.initForm();
        this.getTenDvi();
        this.getGoiDvu();

        this.formGroup.valueChanges.subscribe(() => this.calculateNgayHetHan());

    }

    getControl(controlName: string): FormControl {
        return this.formGroup.get(controlName) as FormControl;
    }


    initForm() {
        this.formGroup = this.fb.group({
            maDvi: [{ value: '', disabled: this.isEdit || this.isView }, Validators.required],
            zoaId: [{ value: '', disabled: this.isEdit || this.isView }, Validators.required],
            maGoiDvu: ['', Validators.required],
            ngayDky: [this.isEdit || this.isView ? '' : this.getCurrentDate(), Validators.required],
            ngayHluc: [this.isEdit || this.isView ? '' : this.getCurrentDate(), Validators.required],
            tgian: ['', Validators.required],
            dviTgian: [this.listDviTGian[0].value, Validators.required],
            ngayHetHluc: ['', Validators.required],
            tthaiNvu: [this.listTThaiHDong[0].value, Validators.required],
        });
        this.formGroup.get('ngayHetHluc')?.setValue('');
        this.formGroup.get('ngayHetHluc')?.disable();
        if (this.subscriber.data) {
            this.formGroup.patchValue(this.subscriber.data);
            if (this.subscriber.data?.maDvi) {
                this.getZoaID(this.subscriber.data.maDvi);
            }
            const formattedData = {
                ...this.subscriber.data,
                ngayDky: this.formatDate(this.subscriber.data.ngayDky),
                ngayHluc: this.formatDate(this.subscriber.data.ngayHluc),
                ngayHetHluc: this.formatDateNgayHetHluc(this.subscriber.data.ngayHetHluc),
                tthaiNvu: this.getTThaiNvu(this.subscriber.data.tthaiNvu)
            };
            this.formGroup.patchValue(formattedData);
        }

        if (this.isView) {
            this.formGroup.disable();
        }
        // console.log(this.formGroup.getRawValue());
    }

    getTenDvi() {
        this.sb.listTenDvi().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    const data = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                    this.listTenDvi = [...data];
                }
            },
            error: (err) => {
                console.error("Lỗi lấy tên gói dịch vụ", err);
            }
        });
    };

    onMaDviChange(event: any) {
        if (event.value) {
            this.getZoaID(event.value);
        }
    }



    getZoaID(maDvi: string) {
        {
            this.sb.listZoaID(maDvi).subscribe({
                next: (res) => {
                    if (res.status === 200 && res.data) {
                        this.listZoaID = Object.entries(res.data).map(([key, value]) => ({
                            name: value as string,
                            value: key
                        }));
                    }
                },
                error: (err) => {
                    console.error("Lỗi lấy tên gói dịch vụ", err);
                }
            });
        }

    }

    getGoiDvu() {
        this.sb.listTenGoiDvu().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.listGoiDvu = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                }
            },
            error: (err) => {
                console.error("Lỗi lấy tên gói dịch vụ", err);
            }
        });
    };


    calculateNgayHetHan() {
        const tgian = this.formGroup.get('tgian')?.value;
        const dviTgian = this.formGroup.get('dviTgian')?.value;

        const ngayHluc = new Date(this.formGroup.get('ngayHluc')?.value);
        if (dviTgian === 'months') {
            ngayHluc.setMonth(ngayHluc.getMonth() + tgian);
        } else if (dviTgian === 'days') {
            ngayHluc.setDate(ngayHluc.getDate() + tgian);
        }
        const ngayHetHan: string = [
            String(ngayHluc.getDate()).padStart(2, '0'),
            String(ngayHluc.getMonth() + 1).padStart(2, '0'),
            ngayHluc.getFullYear()
        ].join('/');
        this.formGroup.get('ngayHetHluc')?.setValue(ngayHetHan, { emitEvent: false });
    }


    formatDate(dateStr: string): string {
        if (!dateStr || dateStr.length !== 8) return '';
        return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
    }

    formatDateNgayHetHluc(dateStr: string): string {
        if (!dateStr || dateStr.length !== 8) return '';
        return `${dateStr.substring(6, 8)}/${dateStr.substring(4, 6)}/${dateStr.substring(0, 4)}`;
    }

    getCurrentDate(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }



    getTThaiNvu(tthaiNvu: string): string {
        if (tthaiNvu == 'Đang sử dụng') {
            return 'DSD'
        } else {
            return 'NSD'
        }
    }


    saveData() {
        if (this.formGroup.invalid) {
            return;
        }
        let formValue = this.formGroup.getRawValue();
        if (formValue.ngayHetHluc) {
            const [dd, mm, yyyy] = formValue.ngayHetHluc.split('/');
            formValue.ngayHetHluc = `${yyyy}${mm}${dd}`;
        }
        formValue.ngayDky = formValue.ngayDky ? formValue.ngayDky.replace(/-/g, '') : '';
        formValue.ngayHluc = formValue.ngayHluc ? formValue.ngayHluc.replace(/-/g, '') : '';
        this.subscriber.data?.maThueBao ? this.onUpdate(formValue) : this.onAdd(formValue);
    }


    onAdd(subscriber: Subscriber) {
        this.sb.create(subscriber).pipe(takeUntil(this.destroyed$))
            .subscribe({
                next: () => {
                    this.dialogRef.close(true);
                    this.toastService.showSuccess('Thêm thành công', 'Success');
                },
                error: () => {
                    this.dialogRef.close(true);
                    this.toastService.showError('Thêm thất bại', 'Error');
                }
            });

    }

    onUpdate(subscriber: Subscriber) {
        const maThueBao = this.subscriber.data?.maThueBao;
        if (maThueBao) {
            this.sb.update(maThueBao, subscriber).pipe(takeUntil(this.destroyed$))
                .subscribe({
                    next: () => {
                        this.dialogRef.close(true);
                        this.toastService.showSuccess('Cập nhật thành công', 'Success');
                    },
                    error: () => {
                        this.dialogRef.close(true);
                        this.toastService.showError('Cập nhật thất bại', 'Error');
                    }
                });
        }

    }


    closeModal() {
        this.dialogRef.close();
    }


    ngOnDestroy() {
        this.destroyed$.complete();
        this.destroyed$.unsubscribe();
    }


}
