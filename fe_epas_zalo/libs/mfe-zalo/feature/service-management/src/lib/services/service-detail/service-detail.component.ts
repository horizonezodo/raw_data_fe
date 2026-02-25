import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { CommonData, ServicePackageMapping, TemplateMapping, TransactionMapping, Service, ServiceService, ServiceDetail } from 'mfe-zalo/data-access';
import { Action, compareTimes, DataDialog, ToastService } from "@mfe/service-common";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ReplaySubject } from "rxjs";
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';


@Component({
  selector: 'lib-service-detail',
  templateUrl: './service-detail.component.html',
  styleUrls: ['./service-detail.component.scss'],
})
export class ServiceDetailComponent implements OnInit, OnDestroy {
  maDvu: string
  isAdd: boolean;
  isView: boolean;
  selectedTab = 0;
  formServiceInfo: FormGroup<any>;
  formServicePackageMapping: FormGroup;
  formTemplateMapping: FormGroup;
  formTransactionMapping: FormGroup;
  commonData: CommonData = {};
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ServiceDetailComponent>,
    private serviceService: ServiceService,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.action == Action.ADD) {
      this.isAdd = true;
    }
    if (country.action == Action.VIEW) {
      this.isView = true;
    }
    if (country.data) {
      this.maDvu = country.data.maDvu;
      this.commonData = country.data.commonData;
    }
  }

  ngOnInit() {
    this.initFormDetail();
    if (this.isAdd) {
      this.formServiceInfo.patchValue({
        tthaiNvu: "DSD",
        maLoaiDvu: "THONGBAO",
        hthucGui: "TUDONG",
        tgianGui: "GUINGAY",
      })
    } else {
      this.loadServiceDetails();
    }

    console.log("common", this.commonData);
  }

  get title() {
    if (this.isAdd) {
      return 'Thêm mới dịch vụ';
    }
    if (this.isView) {
      return 'Thông tin dịch vụ';
    }
    return 'Cập nhật dịch vụ';
  }

  initFormDetail() {
    this.formServiceInfo = this.fb.group({
      maDvu: [
        { value: '', disabled: !this.isAdd },
        [
          Validators.required,
          Validators.maxLength(32),
          Validators.pattern(/^[a-zA-Z0-9._-]+$/)
        ]
      ],
      tenDvu: [
        '',
        [Validators.required, Validators.maxLength(256)]
      ],
      maLoaiDvu: [''],
      dvuLQuan: [''],
      tthaiNvu: ['', Validators.required],
      mota: [
        '',
        [Validators.maxLength(1024)]
      ],
      hthucGui: [{ value: '', disabled: true }],
      tgianGui: [{ value: '', disabled: true }],
      gioBdauGui: [{ value: '', disabled: true }],
      gioKthucGui: [{ value: '', disabled: true }],
      soLguiTbai: [
        null,
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          Validators.min(1),
          Validators.max(999999999),
        ],
      ],
    });

    this.formServicePackageMapping = new FormGroup({
      gdvDtos: this.fb.array([]),
    });

    this.formTransactionMapping = new FormGroup({
      gdDtos: this.fb.array([]),
    });

    this.formTemplateMapping = new FormGroup({
      tempDtos: this.fb.array([]),
    });

    if (this.isView) {
      this.formServiceInfo.disable();
      this.formServicePackageMapping.disable();
      this.formTransactionMapping.disable();
      this.formTemplateMapping.disable();
    }
  }

  get gdvDtos(): FormArray {
    return this.formServicePackageMapping.get('gdvDtos') as FormArray
  }

  get gdDtos(): FormArray {
    return this.formTransactionMapping.get('gdDtos') as FormArray
  }

  get tempDtos(): FormArray {
    return this.formTemplateMapping.get('tempDtos') as FormArray
  }

  addServicePackageMapping(dto: ServicePackageMapping) {
    this.gdvDtos.push(this.fb.group({
      maGoiDvu: dto?.maGoiDvu || '',
      tenGoiDvu: dto?.tenGoiDvu || '',
      mota: dto?.mota || '',
      tthaiNvu: this.getCommonNameByValue('TTHAI_DVU', dto?.tthaiNvu),
      ngayTao: dto?.ngayTao || '',
    }));
  }

  addTransactionMapping(dto: TransactionMapping) {
    this.gdDtos.push(this.fb.group({
      maLoaiGdich: dto?.maLoaiGdich || '',
      tenLoaiGdich: dto?.tenLoaiGdich || '',
    }));
  }

  addTemplateMapping(dto: TemplateMapping) {
    this.tempDtos.push(this.fb.group({
      maDvi: dto?.maDvi || '',
      tenDvi: dto?.tenDvi || '',
      zoaId: dto?.zoaId || '',
      maMau: dto?.maMau || '',
      tenMau: dto?.tenMau || '',
    }));
  }

  loadServiceDetails() {
    if (!this.maDvu) return;
    this.serviceService.getChiTietDvu(this.maDvu).subscribe({
      next: (res: any) => {
        this.formServiceInfo.patchValue({
          maDvu: res.ttchungDto?.maDvu || '',
          tenDvu: res.ttchungDto?.tenDvu || '',
          maLoaiDvu: res.ttchungDto?.maLoaiDvu || '',
          dvuLQuan: res.ttchungDto?.dvuLQuan || '',
          tthaiNvu: res.ttchungDto?.tthaiNvu || '',
          mota: res.ttchungDto?.mota || '',
          hthucGui: res.ttchungDto?.hthucGui || '',
          tgianGui: res.ttchungDto?.tgianGui || '',
          gioBdauGui: res.ttchungDto?.gioBdauGui || '',
          gioKthucGui: res.ttchungDto?.gioKthucGui || '',
          soLguiTbai: res.ttchungDto?.soLguiTbai || '',
        });

        res.gdvDtos?.forEach((dto: ServicePackageMapping) => this.addServicePackageMapping(dto));
        res.gdDtos?.forEach((dto: TransactionMapping) => this.addTransactionMapping(dto));
        res.tempDtos?.forEach((dto: TemplateMapping) => this.addTemplateMapping(dto));
      },
      error: (err) => {
        console.log("Không lấy được chi tiết dịch vụ: ", err);
      }
    }
    );
  }
  getCommonNameByValue(key: string, value: string): string | undefined {
    const items = this.commonData[key];
    if (!items) {
      return "";
    }
    const item = items.find(item => item.value === value);
    return item ? item.name : "";
  }

  onSubmit() {
    if (this.formServiceInfo.invalid) {
      this.toastService.showWarning('Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc.');
      this.formServiceInfo.markAllAsTouched();
      return;
    }

    const startTime = this.formServiceInfo.getRawValue().gioBdauGui;
    const endTime = this.formServiceInfo.getRawValue().gioKthucGui;

    if (!compareTimes(startTime, endTime)) {
      this.toastService.showWarning('Thời gian kết thúc phải lớn hơn thời gian bắt đầu!');
      return;
    }

    const formData: ServiceDetail = {
      ttchungDto: this.formServiceInfo.getRawValue(),
      gdvDtos: this.formServicePackageMapping.value.gdvDtos,
      gdDtos: this.formTransactionMapping.value.gdDtos,
      tempDtos: this.formTemplateMapping.value.tempDtos,
    };

    if (this.isAdd) {
      this.createService(formData);
    } else {
      this.updateService(formData);
    }
  }

  selectTab(index: number) {
    this.selectedTab = index;
  }

  private createService(formData: ServiceDetail) {
    this.serviceService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Tạo mới dịch vụ thành công');
        this.closeModal(true);
      },
      error: (err: any) => {
        this.toastService.showError('Tạo mới dịch vụ thất bại');
      }
    });
  }

  private updateService(formData: ServiceDetail) {
    this.serviceService.update(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật dịch vụ thành công');
        this.closeModal(true);
      },
      error: (err: any) => {
        this.toastService.showError('Cập nhật dịch vụ thất bại');
      }
    });
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
