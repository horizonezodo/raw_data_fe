// dynamic-form.component.ts
import { Component, Input, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  DynFormFrame,
  DynControlMeta,
  ReportParamCond,
} from 'admin/data-access';

@Component({
  selector: 'lib-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
})
export class DynamicFormComponent implements OnInit {
  @Input() frame!: DynFormFrame;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    // 1. Preload options cho các select/combobox
    this.frame.meta
      .filter((m) => m.bindings && m.bindings.length > 0)
      .forEach((m) => this.loadOptions(m));

    // 2. Thiết lập binding và trạng thái ban đầu
    this.frame.meta.forEach((m) => {
      // Khởi tạo trạng thái mặc định
      m.isEnabled = true;
      m.isMultiple = m.controlType === 'MULTI_COMBO';

      // Thiết lập các binding
      (m.bindings || []).forEach((b) => {
        const srcCtrl = this.frame.formGroup.get(b.sourceParamCode)!;
        srcCtrl.valueChanges.subscribe((val) => this.applyBinding(m, b, val));
      });
    });
  }

  private loadOptions(meta: DynControlMeta) {
    // Khởi tạo options nếu chưa có
    if (!meta.options) {
      meta.options = [];
    }

    // Thêm options từ reportParamConds
    if (meta.bindings && meta.bindings.length > 0) {
      meta.bindings.forEach(binding => {
        if (binding.sourceParamValue && binding.sourceParamValueName) {
          // Chỉ thêm nếu chưa tồn tại trong options
          const existingOption = meta.options!.find(opt => opt.value === binding.sourceParamValue);
          if (!existingOption) {
            meta.options!.push({
              value: binding.sourceParamValue,
              label: binding.sourceParamValueName
            });
          }
        }
      });
    }
  }

  private applyBinding(meta: DynControlMeta, b: ReportParamCond, val: any) {
    const ok = this.checkCond(val, b.conditionType, b.sourceParamValue);
    const ctrl = this.frame.formGroup.get(meta.code)!;

    switch (b.conditionType) {
      case 'Enable':
        meta.isEnabled = ok;
        ok ? ctrl.enable() : ctrl.disable();
        break;
      case 'Disable':
        meta.isEnabled = !ok;
        ok ? ctrl.disable() : ctrl.enable();
        break;
      case 'Multiple':
        meta.isMultiple = ok;
        meta.controlType = ok ? 'MULTI_COMBO' : 'COMBOBOX';
        break;
      case 'Not Multiple':
        meta.isMultiple = !ok;
        meta.controlType = ok ? 'COMBOBOX' : 'MULTI_COMBO';
        break;
      case 'Where':
        // Không cần gọi API nữa vì backend đã xử lý
        break;
      default: // >, <, >=, <=, =, !=
        if (!this.checkValidation(val, b.conditionType, b.sourceParamValue)) {
          ctrl.setErrors({ validation: true });
        } else {
          ctrl.setErrors(null);
        }
    }
  }

  private checkCond(actual: any, type: string, expected: any): boolean {
    switch (type) {
      case '=':
        return actual == expected;
      case '!=':
        return actual != expected;
      case '>':
        return actual > expected;
      case '<':
        return actual < expected;
      case '>=':
        return actual >= expected;
      case '<=':
        return actual <= expected;
      default:
        return false;
    }
  }

  private checkValidation(actual: any, type: string, expected: any): boolean {
    return this.checkCond(actual, type, expected);
  }
}
