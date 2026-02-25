import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ServicePackageDetail, ServicePackageService, StatusServicePackageDetail } from 'mfe-zalo/data-access';
import { Action, DataDialog, ToastService } from "@mfe/service-common";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ReplaySubject, takeUntil } from "rxjs";
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';

@Component({
  selector: 'lib-service-package-detail',
  templateUrl: './service-package-detail.component.html',
  styleUrls: ['./service-package-detail.component.scss'],
})
export class ServicePackageDetailComponent implements OnInit, OnDestroy {
  maGoiDvu: string;
  listTThai: { name: string, value: string }[] = [];
  data: ServicePackageDetail;
  isAdd: boolean;
  formTitle = '';
  selectedTab = 0;

  formInfo: FormGroup;
  formMapping: FormGroup;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ServicePackageDetailComponent>,
    private servicePackageService: ServicePackageService,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    this.isAdd = country.action === Action.ADD;
    this.maGoiDvu = country.data.maGoiDvu;
    this.listTThai = country.data.listTThai;
  }

  ngOnInit() {
    this.initFormDetail();
    if (this.isAdd) {
      this.formInfo.patchValue({
        tThaiNvu: "DSD"
      })
    } else {
      this.loadServicePackageDetails();
    }
  }


  initFormDetail() {
    this.formInfo = this.fb.group({
      maGoiDvu: [
        { value: '', disabled: !this.isAdd },
        [
          Validators.required,
          Validators.maxLength(32),
          Validators.pattern(/^[a-zA-Z0-9._-]+$/)
        ]
      ],
      tenGoiDvu: ['', Validators.required],
      tThaiNvu: [''],
      moTa: [''],
    });

    this.formMapping = this.fb.group({
      mappingDvuDtos: this.fb.array([]),
    });
  }


  get mappingDvuDtos(): FormArray {
    return this.formMapping.get('mappingDvuDtos') as FormArray;
  }

  addMappingDvu(dto: any) {
    this.mappingDvuDtos.push(this.fb.group({
      maDvu: [dto?.maDvu || ''],
      tenDvu: [dto?.tenDvu || ''],
      maLoaiDvu: [dto?.maLoaiDvu || ''],
      tenLoaiDvu: [dto?.tenLoaiDvu || ''],
    }));
  }

  loadServicePackageDetails() {
    if (!this.maGoiDvu) return;
    this.servicePackageService.getDetail(this.maGoiDvu).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (res) => {
        this.data = res;
        this.formInfo.patchValue({
          maGoiDvu: this.data.tTinChungDto?.maGoiDvu || '',
          tenGoiDvu: this.data.tTinChungDto?.tenGoiDvu || '',
          tThaiNvu: this.data.tTinChungDto?.tThaiNvu || '',
          moTa: this.data.tTinChungDto?.moTa || '',
        });

        this.data.mappingDvuDtos?.forEach((dto) => this.addMappingDvu(dto));
      },
      error: (err) => {
        console.log("Không lấy được chi tiết gói dịch vụ: ", err);
      }
    });
  }

  onSubmit() {
    if (this.formInfo.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc.');
      this.formInfo.markAllAsTouched();
      return;
    }

    const formData: ServicePackageDetail = {
      tTinChungDto: this.formInfo.getRawValue(),
      mappingDvuDtos: this.formMapping.value.mappingDvuDtos,
    };
    if (this.isAdd) {
      this.createServicePackage(formData);
    } else {
      this.updateServicePackage(formData);
    }
  }



  selectTab(index: number) {
    this.selectedTab = index;
  }

  private createServicePackage(formData: ServicePackageDetail) {
    this.servicePackageService.create(formData).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Tạo mới gói dịch vụ thành công');
        this.closeModal(true);
      },
      error: (err: any) => {
        console.log("Không lấy được danh sách trạng thái: ", err);
        this.toastService.showError('Tạo mới gói dịch vụ thất bại');
      }
    });
  }

  private updateServicePackage(formData: ServicePackageDetail) {
    this.servicePackageService.update(formData).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật gói dịch vụ thành công');
        this.closeModal(true);
      },
      error: (err: any) => {
        this.toastService.showError('Cập nhật gói dịch vụ thất bại');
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
