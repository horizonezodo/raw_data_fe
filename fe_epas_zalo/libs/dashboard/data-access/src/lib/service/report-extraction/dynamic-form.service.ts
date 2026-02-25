// dynamic-form.service.ts
import { Injectable } from '@angular/core';
import { groupBy } from 'lodash';
import { FormControl, FormGroup } from '@angular/forms';
import {
  DynControlMeta,
  FrameForms,
  DynFormFrame,
  ReportParamConfig,
} from '../../models';

@Injectable({ providedIn: 'root' })
export class DynamicFormService {
  /**
   * paramConfigs: mảng ReportParamConfig từ API trả về
   */
  build(paramConfigs: ReportParamConfig[]): FrameForms {
    const byFrame = groupBy(paramConfigs, (p: any) => p.displayFrame);

    return {
      extractCond: this.toFrame(byFrame['CM048.001'] ?? []),
      detailScope: this.toFrame(byFrame['CM048.002'] ?? []),
    };
  }

  /**
   * Chuyển đổi từ mảng ReportParamConfig thành DynFormFrame
   */
  private toFrame(configs: ReportParamConfig[]): DynFormFrame {
    configs.sort((a, b) => a.sortNumber - b.sortNumber);

    const controls: { [k: string]: FormControl } = {};
    const meta: DynControlMeta[] = [];

    configs.forEach((p) => {
      // Khởi tạo form control với giá trị mặc định phù hợp với loại control
      let defaultValue = null;

      if (p.controlType === 'CHECKBOX') {
        defaultValue = false;
      } else if (p.controlType === 'MULTI_COMBO') {
        defaultValue = [];
      }

      controls[p.parameterCode] = new FormControl(defaultValue);

      const idx = p.sortNumber - 1;
      meta.push({
        code: p.parameterCode,
        label: p.parameterName,
        controlType: p.controlType,
        resourceSql: p.resourceSql,
        col: (idx % 2) as 0 | 1,
        row: Math.floor(idx / 2),
        bindings: p.reportParamConds || [],
        isEnabled: true,
        isMultiple: p.controlType === 'MULTI_COMBO',
      });
    });

    const formGroup = new FormGroup(controls);

    return {
      formGroup,
      meta,
      getValues: () => {
        return formGroup.value;
      }
    };
  }
}
