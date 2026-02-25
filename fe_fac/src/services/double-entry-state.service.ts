import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({ providedIn: 'root' })
export class DoubleEntryFormStateService {
  formTransactionValue: any = null;
  formObjectValue: any = null;
  formControlValue: any = null;
  tableData: any[] = [{},{},{}];
  isViewMode :boolean=false;

  formValue: any;
  accCoaMapByClassCode: Record<string, string> = {};

  columns:any;


  disabledState: {
    formTransaction?: any;
    formObject?: any;
    formControl?: any;
  } = {};

   formGroup!: FormGroup;
}
