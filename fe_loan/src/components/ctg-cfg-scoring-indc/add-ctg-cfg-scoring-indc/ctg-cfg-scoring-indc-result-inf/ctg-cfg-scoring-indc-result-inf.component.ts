import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, AbstractControl, FormArray, FormBuilder, FormGroup, Validators, FormsModule, ValidationErrors } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { CtgCfgScoringIndcAdd } from '@/interfaces/ctg-cfg-scoring-indc.interface';
import { MatIconModule } from '@angular/material/icon';
import { ActionTbIpConfig, ColumnsTbIpConfig, InputTableComponent, TbIpConfig } from '@epas/core';

@Component({
  selector: 'lib-ctg-cfg-scoring-indc-result-inf',
  standalone: true, // <-- standalone component
  imports: [CommonModule, ReactiveFormsModule, MatPaginatorModule, FormsModule, MatIconModule, InputTableComponent],
  templateUrl: './ctg-cfg-scoring-indc-result-inf.component.html',
})
export class CtgCfgScoringIndcResultInfComponent implements OnInit {

  // ------------------ inject() ------------------
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  // ----------------------------------------------

  @Input() CtgCfgScoringIndcResultForm!: FormArray;
  @Input() action!: string;
  @Input() data!: CtgCfgScoringIndcAdd;
  @ViewChildren('resultNameInput') resultNameInputs!: QueryList<ElementRef>;
  @Output() tableDataChange = new EventEmitter<any[]>();

  currentPage = 0;
  pageSize = 5;
  originalPageSizes = [5, 10, 15, 20, 50, 100];
  pageSizes = [...this.originalPageSizes];
  isViewAll = false;

  isAdd = false;
  isEdit = false;
  isView = false;

  searchText: string = '';
  selectedRows: Set<number> = new Set();
  checkAll: boolean = false;

  allIndexes: number[] = [];
  filteredIndexes: number[] = [];
  pagedItems: FormGroup[] = [];
  config: TbIpConfig = {
    paginator: true,
    search: true,
    stt: true,
    showHeader: true,
    showTotalRecord: true
  }

  columns: ColumnsTbIpConfig[] = [
    {
      key: 'resultName',
      label: 'Câu trả lời',
      type: 'text',
      editable: true,
    },
    {
      key: 'scoreValue',
      label: 'Điểm số',
      type: 'number',
      editable: true,
    },
    {
      key: 'scoreValueMax',
      label: 'Điểm cận trên',
      type: 'number',
      editable: true,
    },
    {
      key: 'scoreValueMin',
      label: 'Điểm cận dưới',
      type: 'number',
      editable: true,
    },
    {
      key: 'conditionExpression',
      label: 'Biểu thức so sánh',
      type: 'text',
      editable: true,
    },
    {
      key: 'sortNumber',
      label: 'Thứ tự',
      type: 'number',
      editable: true,
    },
  ];

  actions: ActionTbIpConfig[] = [
    {
      type: 'add',
      icon: 'add_circle',
      label: 'Thêm dòng',
      colorIcon: 'green'
    },
    {
      type: 'delete',
      icon: 'delete',
      label: 'Xóa dòng',
      colorIcon: 'red'
    }
  ];

  tableData: any[] = [];

  ngOnInit(): void {
    switch (this.action) {
      case 'add': this.isAdd = true; break;
      case 'edit': this.isEdit = true; break;
      case 'view': this.isView = true; break;
    }

    if (this.data?.ctgCfgScoringIndcResultDTOS?.length) {
      this.tableData = this.data.ctgCfgScoringIndcResultDTOS;
    }
  }

  createLoanApprvItem(stt: number): FormGroup {
    return this.fb.group({
      stt: [stt],
      resultName: ['', Validators.required],
      scoreValue: ['', Validators.required],
      scoreValueMax: ['', Validators.required],
      scoreValueMin: ['', Validators.required],
      conditionExpression: [''],
      sortNumber: ['']
    }, { validators: this.scoreRangeValidator });
  }

  scoreRangeValidator(group: AbstractControl): ValidationErrors | null {
    const value = Number(group.get('scoreValue')?.value);
    const min = Number(group.get('scoreValueMin')?.value);
    const max = Number(group.get('scoreValueMax')?.value);

    const errors: ValidationErrors = {};

    if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
      errors['minMaxInvalid'] = true;
    }

    if (!Number.isNaN(value)) {
      if (
        (!Number.isNaN(min) && value < min) ||
        (!Number.isNaN(max) && value > max)
      ) {
        errors['outOfRange'] = true;
      }
    }

    return Object.keys(errors).length ? errors : null;
  }

  markRowAsTouched(rowIndex: number): void {
    const rowGroup = this.pagedItems[rowIndex];

    for (const key of Object.keys(rowGroup.controls)) {
      const control = rowGroup.get(key);
      if (!control) continue;

      control.markAsTouched({ onlySelf: true });
      control.updateValueAndValidity({ onlySelf: true });
    }
  }

  onTableChange(data: any[]) {
    this.tableDataChange.emit(data);
  }
}
