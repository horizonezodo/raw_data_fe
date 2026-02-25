import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonData } from 'mfe-zalo/data-access';

@Component({
  selector: 'lib-service-info',
  templateUrl: './service-info.component.html',
  styleUrls: ['./service-info.component.scss'],
})
export class ServiceInfoComponent implements OnInit {
  @Input() formData: FormGroup;
  @Input() commonData: CommonData;
  @Input() isView: boolean;

  ngOnInit() {
    console.log("object", this.formData.getRawValue());

    // Lắng nghe thay đổi của dvuLQuan
    this.formData.get('dvuLQuan')?.valueChanges.subscribe((value) => {
      if (value === '01' || value === '03') {
        this.formData.get('hthucGui')?.enable();
      } else {
        this.resetAndDisable('hthucGui', 'TUDONG');
        this.resetAndDisable('tgianGui', 'GUINGAY');
        this.resetAndDisable('gioBdauGui');
        this.resetAndDisable('gioKthucGui');
      }
    });

    // Lắng nghe thay đổi của hthucGui
    this.formData.get('hthucGui')?.valueChanges.subscribe((value) => {
      if (value === 'TUDONG') {
        this.formData.get('tgianGui')?.enable();
      } else {
        this.resetAndDisable('tgianGui', 'GUINGAY');
        this.resetAndDisable('gioBdauGui');
        this.resetAndDisable('gioKthucGui');
      }
    });

    // Lắng nghe thay đổi của tgianGui
    this.formData.get('tgianGui')?.valueChanges.subscribe((value) => {
      if (value === 'CAIDATGIO') {
        this.formData.get('gioBdauGui')?.enable();
        this.formData.get('gioKthucGui')?.enable();
      } else {
        this.resetAndDisable('gioBdauGui');
        this.resetAndDisable('gioKthucGui');
      }
    });
  }

  // Hàm tiện ích để reset và disable một field
  private resetAndDisable(controlName: string, value: string = ''): void {
    this.formData.get(controlName)?.reset(value);
    this.formData.get(controlName)?.disable();
  }

  // 01: Dịch vụ gắn với giao dịch
  // 02: Dịch vụ gắn với chiến dịch
  // 03: Cả 2
  onCheckboxChange(event: Event, value: string): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentValue = this.formData.get('dvuLQuan')?.value;

    let newValue = '';
    if (isChecked) {
      if (currentValue === '01' && value === '02') {
        newValue = '03';
      } else if (currentValue === '02' && value === '01') {
        newValue = '03';
      } else {
        newValue = value;
      }
    } else {
      if (currentValue === '03') {
        newValue = value === '01' ? '02' : '01';
      } else {
        newValue = '';
      }
    }

    this.formData.get('dvuLQuan')?.setValue(newValue);
  }
}
