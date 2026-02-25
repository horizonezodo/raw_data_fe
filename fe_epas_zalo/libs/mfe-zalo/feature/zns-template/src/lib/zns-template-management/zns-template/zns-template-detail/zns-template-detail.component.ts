import { Component, ElementRef, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ZnsTemplateDetail, ZnsTemplateService } from "mfe-zalo/data-access";
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from "@angular/forms";
import { ReplaySubject, Subscription } from "rxjs";
import { Action, DataDialog, ToastService } from "@mfe/service-common";
import { MODAL_SIZE } from "regex";

import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { ZnsImageComponent } from "./zns-image/zns-image.component";
import {
    HelpSettingParameterModalComponent
} from "./help-setting-parameter-modal/help-setting-parameter-modal.component";
import {
    HelpSettingTechnicalModalComponent
} from "./help-setting-technical-modal/help-setting-technical-modal.component";
import {
    HelpContentParameterModalComponent
} from "./help-content-parameter-modal/help-content-parameter-modal.component";
import { HelpDesignLogoModalComponent } from "./help-design-logo-modal/help-design-logo-modal.component";
import { ZnsTemplateAvailableComponent } from "./zns-template-available/zns-template-available.component";

@Component({
    selector: 'lib-zns-template-detail',
    templateUrl: './zns-template-detail.component.html',
    styleUrls: ['./zns-template-detail.component.scss'],
})
export class ZnsTemplateDetailComponent implements OnInit, OnDestroy {
    data: ZnsTemplateDetail;
    isEdit: boolean;
    formGroup: FormGroup;
    maxRowsBang = 8;
    maxRowsVanBan = 4;
    maxRowsButton = 2;
    countRowTso = 0;
    disable = false;
    isLogoSangSelected = false;
    isLogoToiSelected = false;
    private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
    listTenDvi: { name: string; value: string }[] = [];
    listZoaID: { name: string; value: string }[] = [];
    listLoaiZns: { name: string; value: string }[] = [];
    listMucDichGui: { name: string; value: string }[] = [];
    listLoaiButton: { name: string; value: string }[] = [];
    // listGoiDvu: { name: string; value: string }[] = [];
    listCtaoTso: { name: string; value: string }[] = [];
    listCdatKthuat: { name: string; value: string }[] = []
    listNganHang: { name: string; value: string }[] = []
    selectedType: 'logo' | 'anh' = 'logo';
    imageControls = ['anh1', 'anh2', 'anh3'];
    previewImage: string = '';
    fileNameLogoSang = '';
    fileNameLogoToi = '';
    fileNameAnh: string[] = [];
    showTooltipLogo = false;
    showTooltipTso = false;
    showTooltipTsoContent = false;
    showTooltipTech = false;
    isSyncing = false;
    currLoaiZns = '';
    isResetting = false;
    isUpdatingRowsTso = false;
    isUpdatingLoaiZns = false;
    private valueChangesSubscription: Subscription;
    @ViewChild('fileLogo') fileLogo!: ElementRef;



    constructor(private fb: FormBuilder,
        private znsTemplateService: ZnsTemplateService,
        private toastService: ToastService,
        private dialog: MatDialog,
        private dialogRef: MatDialogRef<ZnsTemplateDetailComponent>,
        @Inject(MAT_DIALOG_DATA) public zns: DataDialog<any>
    ) {
        if (zns.action == Action.EDIT) {
            this.isEdit = true;
        }
    }

    ngOnInit() {
        this.initForm();
        this.getTenDvi();
        this.getLoaiZns();
        this.getLoaiTso();
        this.getMucDichGui();
        this.getLoaiButton();
        this.getCauTaoTso();
        this.getListNganHang();
        this.formGroup.valueChanges.subscribe(() => {
            this.syncData();
        });
    }

    getControl(controlName: string): FormControl {
        return this.formGroup.get(controlName) as FormControl;
    }


    initForm() {
        this.formGroup = this.fb.group({
            maDvi: ['', Validators.required],
            zoaId: ['', Validators.required],
            maMau: [''],
            tenMau: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(60)]],
            loaiZns: [''],
            maLoaiMau: [''],
            donGia: [{ value: '', disabled: true }],
            loaiHanh: ['logo'],
            logoSang: [null],
            logoToi: [null],
            anh1: [null],
            anh2: [null],
            anh3: [null],
            logoSangBase64: [''],
            tenLogoSang: [''],
            logoToiBase64: [''],
            tenLogoToi: [''],
            anh1Base64: [''],
            tenAnh1: [''],
            anh2Base64: [''],
            tenAnh2: [''],
            anh3Base64: [''],
            tenAnh3: [''],
            tdeMau: ['', [Validators.required, Validators.minLength(9), Validators.maxLength(65)]],
            ndungTde: ['', [Validators.maxLength(400)]],
            mauBangs: this.fb.array([]),
            vanBans: this.fb.array([]),
            mauButtons: this.fb.array([]),
            caiDatTSo: this.fb.array([]),
            ghiChu: [''],
            maNganHang: [''],
            tenTKhoan: [''],
            stk: [''],
            soTien: ['', [this.numberOrTagValidator()]],
            noiDungCKhoan: [''],
        });
        if (this.zns.data?.maMau) {
            this.findByMau(this.zns.data.maMau, false);
        }
    }

    resetForm() {
        this.isResetting = true;
        // console.log('Resetting form'); // Debug
        this.countRowTso = 0;

        // Hủy subscription trước khi reset
        if (this.valueChangesSubscription) {
            this.valueChangesSubscription.unsubscribe();
        }

        this.rowsBang.clear({ emitEvent: false });
        this.rowsVanBan.clear({ emitEvent: false });
        this.rowsButton.clear({ emitEvent: false });
        this.rowsTso.clear({ emitEvent: false });

        // Thêm hàng mặc định mà không gọi updateRowsTso ngay lập tức
        this.rowsBang.push(
            this.fb.group({
                tdeBang: ['', Validators.required, Validators.minLength(3), Validators.maxLength(35)],
                ndungBang: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(54), Validators.pattern(/^<.*>$/)]]
            }, { emitEvent: false })
        );

        this.rowsVanBan.push(this.fb.group({
            vanBan: ['']
        }, { emitEvent: false }));

        // Đăng ký lại valueChanges sau khi reset xong
        setTimeout(() => {
            this.isResetting = false; // Cho phép lắng nghe lại
        }, 100);
    }

    loaiZnsChange(value: string) {
        if (this.isResetting || this.isUpdatingLoaiZns) return;
        this.isUpdatingLoaiZns = true;
        console.log('loaiZnsChange called with value:', value); // Debug
        if (this.formGroup.get('loaiZns')?.value !== this.currLoaiZns) {
            // this.resetForm();
            this.rowsTso.clear({ emitEvent: false });
            this.formGroup.patchValue({ loaiZns: value }, { emitEvent: false });
            this.currLoaiZns = value;
        }

        if (value === '2') {
            this.formGroup.patchValue({
                tdeMau: "Mã xác thực của bạn là:",
            })
            const caiDatTSo = this.formGroup.get('caiDatTSo') as FormArray;
            // const mauBangs = this.formGroup.get('mauBangs')?.patchValue([
            //     { tdeBang: 'otp', ndungBang: "<otp>" }
            // ])

            this.rowsBang.push(
                this.fb.group({
                    tdeBang: ['otp'],
                    ndungBang: ['<otp>']
                })
            );

            const firstControl = caiDatTSo.controls[0] as FormGroup;
            firstControl.patchValue({
                maCtaoGtriTso: 'OTP',
                paramType: '12',
            });
            firstControl.get('paramType')?.disable();
            firstControl.get('maCtaoGtriTso')?.disable();
        } else if (value === '4' || value === '5') {
            this.formGroup.patchValue({
                loaiZns: ''
            })
            this.toastService.showWarning("Vui lòng chọn lại!", "Chưa hỗ trợ loại ZNS này!");
        } else {

        }
        this.isUpdatingLoaiZns = false;
    }


    findByMau(maMau: string, selectAvailable: boolean) {
        this.znsTemplateService.findOne(maMau).subscribe({
            next: (res) => {
                this.data = res.data
                // Tạo bản sao dữ liệu để loại bỏ các trường input file
                const formData = { ...res.data };
                delete formData.logoSang;
                delete formData.logoToi;
                delete formData.anh1;
                delete formData.anh2;
                delete formData.anh3;
                if (selectAvailable) {
                    delete formData.maMau
                    delete formData.maDvi
                    delete formData.zoaId
                    delete formData.tenMau
                }
                this.formGroup.patchValue(formData);
                this.getZoaID(formData.maDvi);
                this.updateFormArray('mauBangs', res.data.mauBangs);
                const vanBansArray = Object.keys(res.data)
                    .filter(key => key.startsWith('vban'))
                    .map(key => ({ vanBan: res.data[key] }))
                    .filter(item => item.vanBan !== null && item.vanBan !== undefined);

                this.updateFormArrayVanBan('vanBans', vanBansArray);
                this.updateFormArray('mauButtons', res.data.mauButtons);
                this.updateFormArray('caiDatTSo', res.data.tsoRequests);
                this.upDatePreviewImage(res.data);
                this.fileNameLogoSang = res.data.tenLogoSang;
                this.fileNameLogoToi = res.data.tenLogoToi;
            }

        });

    }


    private updateFormArray(arrayName: string, data: any[]) {
        const formArray = this.formGroup.get(arrayName) as FormArray;
        formArray.clear();

        if (!Array.isArray(data)) {
            console.warn(`Dữ liệu ${arrayName} không phải mảng, đặt giá trị rỗng.`);
            return;
        }

        data.forEach(item => {
            const existingGroup = formArray.controls.find(group => group?.get('tenTso')?.value === item.tenTso);
            if (existingGroup) {
                existingGroup.patchValue(item);
            } else {
                formArray.push(this.fb.group(item));
            }
        });
    }

    private updateFormArrayVanBan(arrayName: string, data: { vanBan: string }[]) {
        const formArray = this.formGroup.get(arrayName) as FormArray;
        formArray.clear();

        if (!Array.isArray(data) || data.length === 0) {
            console.warn(`Dữ liệu ${arrayName} không hợp lệ.`);
            return;
        }

        data.forEach(item => {
            formArray.push(this.fb.group({ vanBan: [item.vanBan] }));
        });
    }

    upDatePreviewImage(image: any) {
        if (image.loaiHanh == 'logo') {
            this.previewImage = image.logoSang ? image.logoSang : image.logoToi
        }
    }


    onMaDviChange(event: any) {
        if (event.value) {
            this.getZoaID(event.value);
        }
    }

    onTypeChange(type: 'logo' | 'anh') {
        this.selectedType = type;
        this.formGroup.get('loaiHanh')?.setValue(type);

        const isLogo = type === 'logo';
        const controlsToAdd = isLogo ? ['logoSang', 'logoToi'] : ['anh1', 'anh2', 'anh3'];
        const controlsToRemove = isLogo ? ['anh1', 'anh2', 'anh3'] : ['logoSang', 'logoToi'];

        // Thêm các control mới
        controlsToAdd.forEach(control => {
            if (!this.formGroup.get(control)) {
                this.formGroup.addControl(control, new FormControl(null));
            }
        });

        // Xóa các control không cần thiết
        controlsToRemove.forEach(control => this.formGroup.removeControl(control));

        // Xóa giá trị của các trường không thuộc loại đã chọn
        const resetFields = isLogo
            ? ['anh1Base64', 'anh2Base64', 'anh3Base64', 'tenAnh1', 'tenAnh2', 'tenAnh3']
            : ['logoSangBase64', 'logoToiBase64', 'tenLogoSang', 'tenLogoToi'];

        resetFields.forEach(field => this.formGroup.patchValue({ [field]: null }));
        if (type == 'logo') {
            this.fileNameAnh = []
        }
        if (type == 'anh') {
            this.fileNameLogoSang = ''
            this.fileNameLogoToi = '';
            this.isLogoSangSelected = false;
            this.isLogoToiSelected = false;

        }
    }

    onDeleteImage() {
        if (this.selectedType === 'logo') {
            this.formGroup.patchValue({
                logoSang: null,
                logoToi: null,
                logoSangBase64: null,
                logoToiBase64: null,
                tenLogoSang: null,
                tenLogoToi: null
            });
            this.isLogoSangSelected = false;
            this.isLogoToiSelected = false;
            this.fileNameLogoToi = '';
            this.fileNameLogoSang = '';
        } else {
            this.formGroup.patchValue({
                anh1: null,
                anh2: null,
                anh3: null,
                anh1Base64: null,
                anh2Base64: null,
                anh3Base64: null,
                tenAnh1: null,
                tenAnh2: null,
                tenAnh3: null
            });
            this.fileNameAnh = []
            this.isLogoSangSelected = false;
            this.isLogoToiSelected = false;

        }
    }


    getTenDvi() {
        this.znsTemplateService.listTenDvi().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    const data = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                    this.listTenDvi = data;
                }
            },
            error: (err) => {
                console.error("Lỗi lấy tên gói dịch vụ", err);
            }
        });
    };


    getZoaID(maDvi: string) {
        {
            this.znsTemplateService.listZoaID(maDvi).subscribe({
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

    getLoaiZns() {
        {
            this.znsTemplateService.listLoaiZNS("LOAI_MAU_TIN").subscribe({
                next: (res) => {
                    if (res.status === 200 && res.data) {
                        this.listLoaiZns = Object.entries(res.data).map(([key, value]) => ({
                            name: value as string,
                            value: key
                        }));
                    }
                },
                error: (err) => {
                    console.error("Lỗi lấy loại ZNS", err);
                }
            });
        }
    }



    getMucDichGui() {
        {
            this.znsTemplateService.listMucDichGui().subscribe({
                next: (res) => {
                    if (res.status === 200 && res.data) {
                        this.listMucDichGui = Object.entries(res.data).map(([key, value]) => ({
                            name: value as string,
                            value: key
                        }));
                    }
                },
                error: (err) => {
                    console.error("Lỗi lấy mục đích gửi", err);
                }
            });
        }

    }


    getLoaiButton() {
        this.znsTemplateService.listLoaiButton().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.listLoaiButton = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                }
            },
            error: (err) => {
                console.error("Lỗi lấy loại button", err);
            }
        });
    };


    getCauTaoTso() {
        this.znsTemplateService.listCtaoTso().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.listCtaoTso = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                }
            },
            error: (err) => {
                console.error("Lỗi lấy cấu tạo giá trị tham số", err);
            }
        });
    };


    getLoaiTso() {
        this.znsTemplateService.listLoaiTso("PARAM_TYPE").subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.listCdatKthuat = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                }
            },
            error: (err) => {
                console.error("Lỗi lấy cấu tạo giá trị tham số", err);
            }
        });
    };


    getListNganHang() {
        this.znsTemplateService.listLoaiTso("BANK").subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.listNganHang = Object.entries(res.data).map(([key, value]) => ({
                        name: value as string,
                        value: key
                    }));
                }
            },
            error: (err) => {
                console.error("Lỗi lấy danh sách ngân hàng", err);
            }
        });
    };



    fileChangeEvent(event: Event, type: 'sang' | 'toi' | 'anh', index?: number) {
        const input = event.target as HTMLInputElement;
        if (!input.files || input.files.length === 0) {
            console.warn('Không có file nào được chọn');
            return;
        }
        const file = input.files[0];

        const sizeModal = MODAL_SIZE.MEDIUM;
        const dialogRef = this.dialog.open(ZnsImageComponent, {
            data: event,
            panelClass: 'custom-modal',
            width: sizeModal.width,
            height: sizeModal.height,
            maxHeight: "90vh"
        });

        dialogRef.afterClosed().subscribe((res: any) => {
            if (res?.blob) {
                const reader = new FileReader();
                reader.readAsDataURL(res.blob);

                reader.onloadend = () => {

                    const base64String = reader.result as string;
                    const cleanBase64 = base64String.split(',')[1]
                    this.previewImage = cleanBase64

                    if (type === 'sang') {
                        this.formGroup.get('logoSangBase64')?.setValue(cleanBase64);
                        this.formGroup.get('tenLogoSang')?.setValue(file.name);
                        this.fileNameLogoSang = file.name
                        // this.isLogoSangSelected = true;
                        // this.isLogoToiSelected = false;
                    } else if (type === 'toi') {
                        this.formGroup.get('logoToiBase64')?.setValue(cleanBase64);
                        this.formGroup.get('tenLogoToi')?.setValue(file.name);
                        this.fileNameLogoToi = file.name
                        // this.isLogoSangSelected = false;
                        // this.isLogoToiSelected = true;
                    } else if (type === 'anh' && index !== undefined) {

                        this.formGroup.get(`anh${index}Base64`)?.setValue(cleanBase64);
                        this.formGroup.get(`tenAnh${index}`)?.setValue(file.name);
                        this.fileNameAnh[index] = file.name;
                    }

                };
            }
        });
    }



    saveData() {
        const formData = this.formGroup.getRawValue();
        const filteredVanBans = formData.vanBans?.filter((vb: any) => vb?.vanBan) || [];

        // Kiểm tra this.data trước khi truy cập thuộc tính
        const data = this.data || {};

        let request: ZnsTemplateDetail = {
            maDvi: formData.maDvi,
            zoaId: formData.zoaId,
            maMau: null,
            tenMau: formData.tenMau,
            loaiZns: formData.loaiZns,
            maLoaiMau: formData.maLoaiMau,
            donGia: formData.donGia,
            loaiHanh: formData.loaiHanh,
            logoSang: formData.logoSangBase64 || data.logoSang || null,
            tenLogoSang: formData.tenLogoSang || data.tenLogoSang || null,
            logoToi: formData.logoToiBase64 || data.logoToi || null,
            tenLogoToi: formData.tenLogoToi || data.tenLogoToi || null,

            tdeMau: formData.tdeMau,
            ndungTde: formData.ndungTde,
            ghiChu: formData.ghiChu,

            mauBangs: formData.mauBangs?.map((bang: any) => ({
                tdeBang: bang.tdeBang,
                ndungBang: bang.ndungBang
            })) || [],

            vban1: filteredVanBans[0]?.vanBan || null,
            vban2: filteredVanBans[1]?.vanBan || null,
            vban3: filteredVanBans[2]?.vanBan || null,
            vban4: filteredVanBans[3]?.vanBan || null,

            mauButtons: formData.mauButtons?.map((btn: any) => ({
                loaiButton: btn.loaiButton,
                ndung: btn.ndung,
                lket: btn.lket
            })) || [],

            caiDatTSo: formData.caiDatTSo?.map((tso: any) => ({
                tenTso: tso.tenTso,
                maCtaoGtriTso: tso.maCtaoGtriTso,
                paramType: tso.paramType,
                ndungTso: tso.ndungTso
            })) || [],
        };

        if (!this.isZns('2') && !this.isZns('3')) {
            request = {
                ...request,
                anh1: formData.anh1Base64 || data.anh1 || null,
                tenAnh1: formData.tenAnh1 || data.tenAnh1 || null,
                anh2: formData.anh2Base64 || data.anh2 || null,
                tenAnh2: formData.tenAnh2 || data.tenAnh2 || null,
                anh3: formData.anh3Base64 || data.anh3 || null,
                tenAnh3: formData.tenAnh3 || data.tenAnh3 || null,
            };
        }

        if (this.isZns('3')) {
            request = {
                ...request,
                maNganHang: formData.maNganHang,
                tenTKhoan: formData.tenTKhoan,
                stk: formData.stk,
                soTien: formData.soTien,
                noiDungCKhoan: formData.noiDungCKhoan,
            };
        }

        if (!this.validateData(request)) {
            console.log("req:", request);
            this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin cần thiết!');
            return;
        }

        if (data?.maMau) {
            request.maMau = data.maMau;
            this.updateZns(request);
        } else {
            this.createZns(request);
        }
    }


    // Hàm kiểm tra dữ liệu trước khi gửi request
    validateData(request: ZnsTemplateDetail): boolean {
        if (!request.maDvi) {
            console.log("❌ Thiếu maDvi");
            return false;
        }

        if (!request.zoaId) {
            console.log("❌ Thiếu zoaId");
            return false;
        }

        if (!request.tenMau) {
            console.log("❌ Thiếu tenMau");
            return false;
        }

        if (!request.loaiZns) {
            console.log("❌ Thiếu loaiZns");
            return false;
        }

        if (!request.logoSang) {
            console.log("❌ Thiếu logoSang");
            return false;
        }

        if (!request.logoToi) {
            console.log("❌ Thiếu logoToi");
            return false;
        }

        if (!request.caiDatTSo.length) {
            console.log("❌ caiDatTSo rỗng");
            return false;
        }

        // if (!request.mauBangs.length) {
        //     console.log("❌ mauBangs rỗng");
        //     return false;
        // }

        // if (!request.mauButtons.length) {
        //     console.log("❌ mauButtons rỗng");
        //     return false;
        // }

        if (this.isZns('3')) {
            if (!request.maNganHang) {
                console.log("❌ Thiếu maNganHang");
                return false;
            }
            if (!request.tenTKhoan) {
                console.log("❌ Thiếu tenTKhoan");
                return false;
            }
            if (!request.stk) {
                console.log("❌ Thiếu stk");
                return false;
            }
            if (!request.soTien) {
                console.log("❌ Thiếu soTien");
                return false;
            }
            if (!request.noiDungCKhoan) {
                console.log("❌ Thiếu noiDungCKhoan");
                return false;
            }
        }

        console.log("✅ Dữ liệu hợp lệ");
        return true;
    }



    createZns(request: ZnsTemplateDetail) {
        this.znsTemplateService.create(request).subscribe({
            next: () => {
                this.toastService.showSuccess('Đăng ký mẫu thành công', 'Success');
                this.closeModal();
            },
            error: (err) => {
                this.toastService.showError('Đăng ký thất bại', 'Errors');
                console.error("Lưu mẫu thất bại: ", err)
            }
        })
    }

    updateZns(request: ZnsTemplateDetail) {
        this.znsTemplateService.update(request).subscribe({
            next: () => {
                this.toastService.showSuccess('Cập nhật mẫu thành công', 'Success');
                this.closeModal();
            },
            error: (err) => {
                this.toastService.showError('Cập nhật mẫu thất bại', 'Errors');
                console.error("Lưu mẫu thất bại: ", err)
            }
        })
    }


    get rowsBang(): FormArray {
        return this.formGroup.get('mauBangs') as FormArray;
    }


    addRowBang() {
        if (this.rowsBang.length < this.maxRowsBang) {
            this.countRowTso++;
            this.updateRowsTso();
            this.rowsBang.push(
                this.fb.group({
                    tdeBang: ['', Validators.required, Validators.minLength(3), Validators.maxLength(35)],
                    ndungBang: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(54), Validators.pattern(/^<.*>$/)]]
                })
            );
        }
    }

    removeRowBang(index: number) {
        if (this.rowsBang.length > 1) {
            this.countRowTso--;
            this.updateRowsTso();
            this.rowsBang.removeAt(index);
        }
    }


    get rowsVanBan(): FormArray {
        return this.formGroup.get('vanBans') as FormArray;
    }


    addRowVanBan() {
        if (this.rowsVanBan.length < this.maxRowsVanBan) {
            this.updateRowsTso();
            this.rowsVanBan.push(
                this.fb.group({
                    vanBan: [''],
                })
            );
        }
    }

    removeRowVanBan(index: number) {
        if (this.rowsVanBan.length > 1) {
            this.updateRowsTso();
            this.rowsVanBan.removeAt(index);
        }
    }

    get rowsButton(): FormArray {
        return this.formGroup.get('mauButtons') as FormArray;
    }

    get rowsTso(): FormArray {
        return this.formGroup.get('caiDatTSo') as FormArray;
    }


    updateRowsTso() {
        if (this.isUpdatingRowsTso) return;
        this.isUpdatingRowsTso = true;
        console.log('updateRowsTso called, countRowTso:', this.countRowTso); // Debug
        const caiDatTSo = this.rowsTso;
        while (caiDatTSo.length < this.countRowTso) {
            caiDatTSo.push(this.createRowTso(), { emitEvent: false });
        }
        while (caiDatTSo.length > this.countRowTso) {
            caiDatTSo.removeAt(caiDatTSo.length - 1, { emitEvent: false });
        }
        this.isUpdatingRowsTso = false;
    }

    createRowTso(): FormGroup {
        return this.fb.group({
            tenTso: new FormControl({ value: '', disabled: true }),
            maCtaoGtriTso: '',
            paramType: '',
            ndungTso: ''
        });
    }


    addRowButton() {
        if (this.rowsButton.length < this.maxRowsButton) {
            this.rowsButton.push(
                this.fb.group({
                    loaiButton: ['', [Validators.minLength(5), Validators.maxLength(30)]], // Đặt trong mảng
                    ndung: [''],
                    lket: [''],
                })
            );
        }
    }


    removeRowButton(index: number) {
        if (this.rowsButton.length > 1) {
            this.rowsButton.removeAt(index);
        }
    }


    selectTemplateAvailable() {
        const sizeModal = MODAL_SIZE.FULL_SCREEN;
        const dialogRef = this.dialog.open(ZnsTemplateAvailableComponent, {
            panelClass: 'custom-modal',
            width: '85vw',
            height: sizeModal.height,
            maxWidth: sizeModal.maxWidth
        });
        dialogRef.afterClosed().subscribe({
            next: (res: ZnsTemplateDetail) => {
                if (res && res?.maMau) {
                    this.findByMau(res.maMau, true);
                }
            },
        });
    }

    extractTags(str: string) {
        if (!str || str.trim() === '') {
            return null;
        }
        const matches = str.match(/<([^>]+)>/g);
        return matches ? matches.map(tag => tag.slice(1, -1)) : [];
    }

    syncData() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        const caiDatTSo = this.formGroup.get('caiDatTSo') as FormArray;
        let extractedTags: string[] = [];

        this.rowsBang.controls.forEach((row, index) => {
            const ndungBang = row.get('ndungBang')?.value;
            const tags = this.extractTags(ndungBang);
            if (tags) {
                extractedTags.push(...tags);
            }
        });

        this.rowsVanBan.controls.forEach((row, index) => {
            const vanBan = row.get('vanBan')?.value;
            const tags = this.extractTags(vanBan);
            if (tags) {
                extractedTags.push(...tags);
            }
        });

        if (this.isZns('3')) {
            const formData = this.formGroup.getRawValue();
            const etSoTien = this.extractTags(formData.soTien);
            const etNoiDungCKhoan = this.extractTags(formData.noiDungCKhoan);
            if (etSoTien) extractedTags.push(...etSoTien);
            if (etNoiDungCKhoan) extractedTags.push(...etNoiDungCKhoan);
        }

        // Tìm kiếm các tag mới
        const newTags = extractedTags.filter(tag => !caiDatTSo.controls.some(control => control.get('tenTso')?.value === tag));

        // Thêm các tag mới vào caiDatTSo
        newTags.forEach(tag => {
            const newRow = this.fb.group({
                tenTso: [tag],
                maCtaoGtriTso: [''],
                paramType: [''],
                ndungTso: ['']
            });

            // Cố định và disable paramType cho etSoTien và etNoiDungCKhoan
            if (this.isZns('3')) {
                const formData = this.formGroup.getRawValue();
                const etSoTien = this.extractTags(formData.soTien);
                const etNoiDungCKhoan = this.extractTags(formData.noiDungCKhoan);

                if (etSoTien && etSoTien.includes(tag)) {
                    newRow.get('paramType')?.setValue('14');
                    newRow.get('paramType')?.disable();
                } else if (etNoiDungCKhoan && etNoiDungCKhoan.includes(tag)) {
                    newRow.get('paramType')?.setValue('15');
                    newRow.get('paramType')?.disable();
                }
            }

            caiDatTSo.push(newRow);
        });

        // Xóa các tag không còn trong extractedTags
        caiDatTSo.controls.slice().forEach((control, index) => {
            if (!extractedTags.includes(control.get('tenTso')?.value)) {
                caiDatTSo.removeAt(index);
            }
        });

        this.isSyncing = false;
    }

    closeModal() {
        this.dialogRef.close();
    }

    isZns(loaiZns: String) {
        return this.formGroup.get('loaiZns')?.value === loaiZns;
    }


    numberOrTagValidator() {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;

            // Kiểm tra nếu là chuỗi dạng <abc>
            if (typeof value === 'string' && /^<[^>]+>$/.test(value)) {
                return null; // Hợp lệ nếu là <abc>
            }

            // Kiểm tra nếu là số
            const numValue = Number(value);
            if (!isNaN(numValue)) {
                if (numValue < 2000) {
                    return { min: { min: 2000, actual: numValue } };
                }
                if (numValue > 500000000) {
                    return { max: { max: 500000000, actual: numValue } };
                }
                return null; // Hợp lệ nếu trong khoảng
            }

            // Không phải số hoặc <abc>
            return { invalidFormat: true };
        };
    }

    ngOnDestroy() {
        this.destroyed$.complete();
        this.destroyed$.unsubscribe();
        if (this.valueChangesSubscription) {
            this.valueChangesSubscription.unsubscribe();
        }
    }

}
