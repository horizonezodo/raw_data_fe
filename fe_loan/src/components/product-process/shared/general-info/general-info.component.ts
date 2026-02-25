import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonDataComponent } from "./common-data/common-data.component";
import { ProductDetailInfoComponent } from './product-detail-info/product-detail-info.component';
import { LnmTxnProductDtlDTO } from '@/interfaces/product-process.interface';
import { ProcessFileDto } from '@epas/core';

@Component({
  selector: 'app-general-info',
  imports: [
    MatExpansionModule,
    CommonDataComponent,
    ProductDetailInfoComponent
  ],
  templateUrl: './general-info.component.html',
})
export class GeneralInfoComponent {

  @Input() formBasicInfo!: FormGroup;
  @Input() isView: boolean = false;
  @Input() expandAll: boolean = false;
  @Input() auditMode: boolean = false;
  @Input() initialDetails?: LnmTxnProductDtlDTO[];
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() detailsChange = new EventEmitter<LnmTxnProductDtlDTO[]>();
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();

  @ViewChild(ProductDetailInfoComponent) productDetailInfoComponent!: ProductDetailInfoComponent;

  getDetails(): LnmTxnProductDtlDTO[] {
    return this.productDetailInfoComponent?.getDetailsForSave() || [];
  }

  onTaskProcessFilesChange(files: ProcessFileDto[]): void {
    this.taskProcessFilesChange.emit(files);
  }
}
