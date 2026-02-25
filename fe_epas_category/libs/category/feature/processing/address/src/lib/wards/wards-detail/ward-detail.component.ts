// import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
// import { CountriesService, DistrictsService, ProvinceService, Ward, WardService } from 'data-access';
// import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
// import { ReplaySubject, takeUntil } from 'rxjs';
// import { Action, DataDialog, ToastService } from '@mfe/service-common';
// import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
// import { WardsComponent } from '../wards.component';

// @Component({
//   selector: 'lib-ward-detail',
//   templateUrl: './ward-detail.component.html',
//   styleUrls: ['./ward-detail.component.scss'],
// })
// export class WardDetailComponent implements OnInit, OnDestroy{
//   data: Ward;
//   countryCodes: string[];
//   provinceCodes: string[];
//   districtCodes: string[];
//   isView: boolean;
//   isEdit: boolean;
//   formGroup: FormGroup;
//   disable = false;
//   private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

//   constructor(private fb: FormBuilder,
//               private wardsService: WardService,
//               private countriesService: CountriesService,
//               private provinceService: ProvinceService,
//               private districtsService: DistrictsService,
//               private toastService: ToastService,
//               private dialogRef: MatDialogRef<WardsComponent>,
//               @Inject(MAT_DIALOG_DATA) public ward: DataDialog<Ward>
//   ) {
//     if (ward.action == Action.VIEW) {
//       this.isView = true;
//     }
//     if (ward.action == Action.EDIT) {
//       this.isEdit = true;
//     }
//   }

//   ngOnInit() {
//     this.getCountries();
//     this.getProvinces();
//     this.getDistricts();
//     this.initForm();
//   }

//   getControl(controlName: string): FormControl {
//     return this.formGroup.get(controlName) as FormControl;
//   }

//   initForm() {
//     this.formGroup = this.fb.group({
//       countryCode: ['', Validators.required],
//       provinceCode: ['', Validators.required],
//       districtCode: ['', Validators.required],
//       wardCode: ['', Validators.required],
//       wardName: ['', Validators.required],
//       shortName: ['']
//     });

//     if (this.ward.data?.id) {
//       this.getOne(this.ward.data?.id);
//     }
//   }

//   getOne(id: number) {
//     this.wardsService.findOne(id).pipe(takeUntil(this.destroyed$))
//       .subscribe({
//         next: (res) => {
//           this.data = res.data;
//           this.formGroup.patchValue(this.data);
//           if (this.isView) {
//             this.formGroup.disable();
//           }
//         },
//         error: () => {
//           this.toastService.showError('Lỗi xảy ra', 'Error');
//         }
//       });
//   }

//   saveData(ward: Ward) {
//     if (this.formGroup.invalid) {
//       return;
//     }
//     this.ward.data?.id ? this.onUpdate(ward) : this.onAdd(ward)
//   };

//   onAdd(ward: Ward) {
//     this.wardsService.create(ward).pipe(takeUntil(this.destroyed$))
//       .subscribe({
//         next: () => {
//           this.dialogRef.close(true);
//           this.toastService.showSuccess('Thêm thành công', 'Success');
//         },
//         error: () => {
//           this.dialogRef.close(true);
//           this.toastService.showError('Thêm thất bại', 'Error');
//         }
//       });
//   }

//   onUpdate(ward: Ward) {
//     const id = this.ward.data?.id;
//     if (id) {
//       this.wardsService.update(id, ward).pipe(takeUntil(this.destroyed$))
//         .subscribe({
//           next: () => {
//             this.dialogRef.close(true);
//             this.toastService.showSuccess('Cập nhật thành công', 'Success');
//           },
//           error: () => {
//             this.dialogRef.close(true);
//             this.toastService.showError('Cập nhật thất bại', 'Error');
//           }
//         });
//     }

//   }

//   getCountries() {
//     this.countriesService.listCountryCode().pipe(takeUntil(this.destroyed$)).subscribe({
//       next: (res) => {
//         this.countryCodes = res.data;
//       },
//       error: () => {
//         this.toastService.showError('Lỗi lấy dữ liệu mã quốc gia', 'Error');
//       }
//     });
//   }

//   getProvinces() {
//     this.provinceService.listProvinceCode().pipe(takeUntil(this.destroyed$)).subscribe({
//       next: (res) => {
//         this.provinceCodes = res.data;
//       },
//       error: () => {
//         this.toastService.showError('Lỗi lấy dữ liệu mã tỉnh thành', 'Error');
//       }
//     });
//   }

//   getDistricts() {
//     this.districtsService.listDistrictCode().pipe(takeUntil(this.destroyed$)).subscribe({
//       next: (res) => {
//         this.districtCodes = res.data;
//       },
//       error: () => {
//         this.toastService.showError('Lỗi lấy dữ liệu mã quận | huyện', 'Error');
//       }
//     });
//   }

//   closeModal() {
//     this.dialogRef.close();
//   }

//   ngOnDestroy() {
//     this.destroyed$.complete();
//     this.destroyed$.unsubscribe();
//   }
// }
