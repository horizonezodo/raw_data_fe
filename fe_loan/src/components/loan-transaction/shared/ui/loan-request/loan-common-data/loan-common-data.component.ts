import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { CustomerInfoComponent } from './customer-info/customer-info.component';
import { LoanRequestDataComponent } from './loan-request-data/loan-request-data.component';
import { CoPayerDataComponent } from './co-payer-data/co-payer-data.component';

@Component({
  selector: 'app-loan-common-data',
  imports: [
    MatExpansionModule,
    CustomerInfoComponent,
    CoPayerDataComponent,
    LoanRequestDataComponent
  ],
  templateUrl: './loan-common-data.component.html',
  styleUrl: './loan-common-data.component.scss',
})
export class LoanCommonDataComponent {

}
