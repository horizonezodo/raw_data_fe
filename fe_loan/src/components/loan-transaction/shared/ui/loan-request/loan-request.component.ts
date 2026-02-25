import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Action, BtnComponent, TabFlexComponent, TabItem } from '@epas/core';
import { MortgageContractComponent } from './mortgage-contract/mortgage-contract.component';
import { LoanCommonDataComponent } from './loan-common-data/loan-common-data.component';

@Component({
  selector: 'app-loan-request',
  imports: [
    TabFlexComponent,
    MortgageContractComponent,
    LoanCommonDataComponent,
    BtnComponent
  ],
  templateUrl: './loan-request.component.html',
  styleUrl: './loan-request.component.scss',
})
export class LoanRequestComponent {
  private readonly dialogRef = inject(MatDialogRef<LoanRequestComponent>);
  public data = inject(MAT_DIALOG_DATA);

  isView: boolean = false;
  isEdit: boolean = false;
  title: string = 'Thêm mới đề nghị vay vốn'

  selectedTab = 0;
  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin chung' },
    { id: 1, label: 'Hợp đồng thế chấp' },
  ];

  constructor() {
    const { action } = this.data;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
  }
  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }


  onSubmit() {
    console.log('ok');
    this.dialogRef.close();
  }

  closeModal() {
    this.dialogRef.close();
  }
}
