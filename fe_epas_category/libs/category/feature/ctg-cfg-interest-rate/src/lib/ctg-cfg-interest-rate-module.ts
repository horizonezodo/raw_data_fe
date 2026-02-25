import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RouterModule } from '@angular/router';

import { MatToolbarModule } from '@angular/material/toolbar';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';

import { ButtonFlexComponent } from 'button-flex';
import { CardFlexComponent } from 'card-flex';
import { ErrorsFlexComponent } from 'errors-flex';

import { TitleFlexComponent } from 'title-flex';

import { MatPaginatorModule } from '@angular/material/paginator';
import { BtnComponent } from 'btn';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { TbBeComponent } from 'tb-be';

import { CtgCfgInterestRateComponent } from './ctg-cfg-interest-rate/ctg-cfg-interest-rate.component';
import { interestRateRoutes } from './lib.router';
import { InterestRateDetailComponent } from './ctg-cfg-interest-rate/ctg-cfg-interest-rate-detail/interest-rate-detail.component';
import { InterestInfoComponent } from './ctg-cfg-interest-rate/interest-info/interest-info.component';
import { CustomTbBeComponent } from 'custom-tb-be';
import { SideBarFlexComponent } from 'side-bar-flex';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(interestRateRoutes),
    MatToolbarModule,
    MatDatepickerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatOptionModule,
    MatRadioModule,
    MatSelectModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatCardModule,
    ButtonFlexComponent,
    CardFlexComponent,
    ErrorsFlexComponent,

    TitleFlexComponent,
    MatPaginatorModule,
    BtnComponent,
    MatCheckboxModule,

    TbBeComponent,
    CustomTbBeComponent,
    SideBarFlexComponent
  ],
  declarations: [
    CtgCfgInterestRateComponent,
    InterestRateDetailComponent,
    InterestInfoComponent,
  ],
  exports: [],
})
export class InterestRateModule {}
