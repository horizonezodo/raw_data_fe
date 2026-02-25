import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormFieldComponent, TitleFlexComponent } from '@epas/core';

@Component({
  selector: 'app-constract-info',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule,
    TitleFlexComponent,
    MatCheckboxModule,
    NumberFormatDirective
  ],
  templateUrl: './constract-info.component.html',
  styleUrl: './constract-info.component.scss',
})
export class ConstractInfoComponent {
  @Input() formContractInfo!: FormGroup;
  title: string = 'Thông tin chuyển hoàn nhóm nợ & trích lập dự phòng';
  subtitle: string = '';

  listDebtType: any[] = [
    { commonCode: 'N1', commonName: 'Nợ ngắn hạn' },
    { commonCode: 'N2', commonName: 'Nợ dài hạn' },
  ];

  listReason: any[] = [
    { commonCode: 'CN01', commonName: 'Điều chỉnh nhóm nợ' },
    { commonCode: 'CN02', commonName: 'Xử lý rủi ro' },
  ];

  listDebtGroup: any[] = [
    { commonCode: '1', commonName: 'Nhóm 1' },
    { commonCode: '2', commonName: 'Nhóm 2' },
    { commonCode: '3', commonName: 'Nhóm 3' },
  ]

  getControl(controlName: string): FormControl {
    return this.formContractInfo.get(controlName) as FormControl;
  }
}
