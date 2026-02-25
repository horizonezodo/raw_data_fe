import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LoanCommonInfoComponent } from "../loan-common-info/loan-common-info.component";
import { PlanInfoComponent } from '../plan-info/plan-info.component';
import { LoanMenberInfoComponent } from '../loan-menber-info/loan-menber-info.component';

@Component({
  selector: 'app-common-info',
  imports: [
    MatExpansionModule,
    PlanInfoComponent,
    LoanCommonInfoComponent,
    LoanMenberInfoComponent
  ],
  templateUrl: './common-info.component.html',
  styleUrl: './common-info.component.scss',
})
export class CommonInfoComponent {

}
