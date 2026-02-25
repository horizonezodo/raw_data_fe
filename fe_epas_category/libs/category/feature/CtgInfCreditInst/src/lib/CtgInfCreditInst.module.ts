import { NgModule } from '@angular/core';
import { CtgInfCreditInstComponent } from './CtgInfCreditInst/CtgInfCreditInst.component';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CtgInfCreditInstRouter } from './lib.router';
import { TbBeComponent } from 'tb-be';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { CtgInfCreditInstDetailComponent } from './CtgInfCreditInst/CtgInfCreditInstDetail/CtgInfCreditInstDetail.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { ReactiveFormsModule } from '@angular/forms';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(CtgInfCreditInstRouter),
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
    MatExpansionModule,
    ReactiveFormsModule 
  ],
  declarations: [CtgInfCreditInstComponent, CtgInfCreditInstDetailComponent],
  exports: [],
})
export class CtgInfCreditInstModule {}
