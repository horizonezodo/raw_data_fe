import { Component, OnInit, OnDestroy, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormFieldComponent } from '@epas/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CrmCommonService } from '@/services/crm-common.service';
import { ComInfProvinceDto, ComInfWardDto } from '@/interfaces/crm-common.interface';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-address-info',
  imports: [CommonModule, FormFieldComponent, ReactiveFormsModule, MatIconModule],
  templateUrl: './address-info.component.html',
  styleUrl: './address-info.component.scss',
})
export class AddressInfoComponent implements OnInit, OnDestroy {
  @Input() formArray!: FormArray;
  @Input() provinces: ComInfProvinceDto[] = [];
  @Input() action: 'approve' | 'edit' | 'init' = 'init';

  private readonly fb = inject(FormBuilder);
  private readonly crmCommonService = inject(CrmCommonService);

  wardsMap: Map<FormGroup, ComInfWardDto[]> = new Map();
  private readonly subscribedControls = new Set<FormGroup>();
  private readonly subscriptions: Subscription[] = [];

  get isDisabled(): boolean {
    return this.action === 'approve';
  }

  ngOnInit(): void {
    if (!this.formArray) return;

    // Monitor for changes in the FormArray structure and values
    this.subscriptions.push(
      this.formArray.valueChanges.subscribe(() => {
        this.syncSubscriptions();
      }),
    );

    // Initial setup
    if (this.formArray.length === 0) {
      this.addAddress();
    } else {
      this.ensureMainAddress();
      this.syncSubscriptions();
    }
  }

  ngOnDestroy(): void {
    for (const sub of this.subscriptions) {
      sub.unsubscribe();
    }
  }

  loadWardsForGroup(formGroup: FormGroup, provinceCode: string): void {
    if (!provinceCode) {
      this.wardsMap.delete(formGroup);
      formGroup.get('wardCode')?.setValue('', { emitEvent: false });
      return;
    }

    this.crmCommonService.getWards(provinceCode).subscribe({
      next: (response) => {
        if (response?.data) {
          this.wardsMap.set(formGroup, response.data);
        }
      },
      error: (error) => {
        console.error('Error loading wards:', error);
        this.wardsMap.delete(formGroup);
      },
    });
  }

  syncSubscriptions(): void {
    for (const formGroup of this.addressForms) {
      if (!this.subscribedControls.has(formGroup)) {
        this.subscribedControls.add(formGroup);

        // Load wards if provinceCode already exists
        const provinceCode = formGroup.get('provinceCode')?.value;
        if (provinceCode) {
          this.loadWardsForGroup(formGroup, provinceCode);
        }

        // Subscribe to future changes
        const provinceControl = formGroup.get('provinceCode');
        if (provinceControl) {
          const sub = provinceControl.valueChanges.subscribe((newProvinceCode) => {
            this.loadWardsForGroup(formGroup, newProvinceCode || '');
          });
          this.subscriptions.push(sub);
        }
      }
    }

    // Cleanup stale subscriptions if needed (optional since we clear on destroy,
    // but good if items are removed from array)
    // For simplicity here, we focus on adding new ones.
  }

  getWards(addressIndex: number): ComInfWardDto[] {
    const formGroup = this.formArray.at(addressIndex) as FormGroup;
    return this.wardsMap.get(formGroup) || [];
  }

  addAddress(): void {
    const isFirstAddress = this.formArray.length === 0;
    const formGroup = this.fb.group({
      provinceCode: ['', Validators.required],
      wardCode: ['', Validators.required],
      isMainAddress: [isFirstAddress],
      detailAddress: ['', Validators.required],
    });

    this.formArray.push(formGroup);
    this.syncSubscriptions();

    if (isFirstAddress) {
      this.ensureMainAddress();
    }
  }

  removeAddress(index: number): void {
    if (this.formArray.length > 1) {
      const formGroup = this.formArray.at(index) as FormGroup;
      const wasMainAddress = formGroup.get('isMainAddress')?.value;

      this.formArray.removeAt(index);
      this.wardsMap.delete(formGroup);
      this.subscribedControls.delete(formGroup);

      if (wasMainAddress) {
        const firstAddressControl = (this.formArray.at(0) as FormGroup).get('isMainAddress');
        firstAddressControl?.setValue(true, { emitEvent: false });
      }
    }
  }

  onMainAddressChange(selectedIndex: number, event: Event): void {
    const checkbox = event.target as HTMLInputElement;

    if (checkbox.checked) {
      for (const [index, control] of this.formArray.controls.entries()) {
        if (index !== selectedIndex) {
          (control as FormGroup).get('isMainAddress')?.setValue(false, { emitEvent: false });
        }
      }
    } else {
      const hasOtherMainAddress = this.formArray.controls.some(
        (control, index) =>
          index !== selectedIndex && (control as FormGroup).get('isMainAddress')?.value === true,
      );

      if (!hasOtherMainAddress) {
        if (this.formArray.length > 1) {
          const otherIndex = selectedIndex === 0 ? 1 : 0;
          (this.formArray.at(otherIndex) as FormGroup).get('isMainAddress')?.setValue(true, { emitEvent: false });
        } else {
          checkbox.checked = true;
          (this.formArray.at(selectedIndex) as FormGroup).get('isMainAddress')?.setValue(true, { emitEvent: false });
        }
      }
    }
  }

  ensureMainAddress(): void {
    const hasMainAddress = this.formArray.controls.some(
      (control) => (control as FormGroup).get('isMainAddress')?.value === true,
    );

    if (!hasMainAddress && this.formArray.length > 0) {
      (this.formArray.at(0) as FormGroup).get('isMainAddress')?.setValue(true, { emitEvent: false });
    }
  }

  getControl(index: number, controlName: string): FormControl {
    const formGroup = this.formArray.at(index) as FormGroup;
    return formGroup.get(controlName) as FormControl;
  }

  get addressForms(): FormGroup[] {
    return (this.formArray?.controls as FormGroup[]) || [];
  }
}
