import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { FormFieldComponent, TextareaComponent } from '@epas/core';
import { CtgComCommonDto } from '@/interfaces/crm-common.interface';

@Component({
  selector: 'app-identity-info-personal',
  imports: [CommonModule, FormFieldComponent, ReactiveFormsModule, TextareaComponent],
  templateUrl: './identity-info-personal.component.html',
})
export class IdentityInfoPersonalComponent implements OnChanges {
  @Input() formGroup!: FormGroup;
  @Input() genderList: CtgComCommonDto[] = [];
  @Input() ethnicityList: CtgComCommonDto[] = [];
  @Input() maritalStatusList: CtgComCommonDto[] = [];
  @Input() professionTypeList: CtgComCommonDto[] = [];
  @Input() eduLevelList: CtgComCommonDto[] = [];
  @Input() eduBackgroundList: CtgComCommonDto[] = [];
  @Input() identificationTypeList: CtgComCommonDto[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (this.formGroup) {
      if (this.genderList?.length > 0) {
        const control = this.formGroup.get('genderCode');
        if (control && (control.value === null || control.value === '')) {
          control.setValue(this.genderList[0].commonCode);
        }
      }
      if (this.identificationTypeList?.length > 0) {
        const control = this.formGroup.get('identificationType');
        if (control && (control.value === null || control.value === '')) {
          control.setValue(this.identificationTypeList[0].commonCode);
        }
      }
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
