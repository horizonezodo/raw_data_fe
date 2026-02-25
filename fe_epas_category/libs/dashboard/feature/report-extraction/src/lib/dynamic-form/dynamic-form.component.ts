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
    this.frame.meta
      .filter((m) => m.bindings && m.bindings.length > 0)
      .forEach((m) => this.loadOptions(m));

    this.frame.meta.forEach((m) => {
      m.isEnabled = true;
      m.isMultiple = m.controlType === 'MULTI_COMBO';

      (m.bindings || []).forEach((b) => {
        const srcCtrl = this.frame.formGroup.get(b.sourceParamCode)!;
        srcCtrl.valueChanges.subscribe((val) => this.applyBinding(m, b, val));
      });
    });
  }

  private loadOptions(meta: DynControlMeta) {
    if (!meta.options) {
      meta.options = [];
    }

    if (meta.bindings && meta.bindings.length > 0) {
      meta.bindings.forEach((binding) => {
        if (binding.sourceParamValue && binding.sourceParamValueName) {
          const existingOption = meta.options!.find(
            (opt) => opt.value === binding.sourceParamValue
          );
          if (!existingOption) {
            meta.options!.push({
              value: binding.sourceParamValue,
              label: binding.sourceParamValueName,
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
        break;
      default:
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
