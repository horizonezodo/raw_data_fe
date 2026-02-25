import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { featureRoutes } from './lib.routes';
import { TableFlexComponent } from 'table-flex';
import { CardFlexComponent } from 'card-flex';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonFlexComponent } from 'button-flex';
import { TableBeFlexComponent } from 'table-be-flex';
import { TitleFlexComponent } from 'title-flex';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { CardDealingRulesComponent } from './rule/card-dealing-rules.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { CustomTableSelectComponent } from './share-ui/custom-table-select/custom-table-select.component';
import { AddCardDealingRulesComponent } from './rule/add-card-dealing-rules/add-card-dealing-rules.component';
import {ErrorsFlexComponent} from "errors-flex";
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { TableSelectComponent } from 'bus-common/table-select';
import { TableBeComponent } from 'table-be';
import { TbFeComponent } from 'tb-fe';
import { BtnComponent } from 'bus-common/btn';
import { CustomTableBeComponent } from './share-ui/custom-tabel-be/custom-table-be.component';
import { CustomPaginatorComponent } from './share-ui/custom-paginator/custom-paginator.component';
import { TbBeComponent } from 'tb-be';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(featureRoutes),
    TableFlexComponent,
    CardFlexComponent,
    MatExpansionModule,
    MatIconModule,
    ReactiveFormsModule,
    ButtonFlexComponent,
    TableBeFlexComponent,
    TitleFlexComponent,
    MatDialogModule,
    MatButtonModule,
    FormsModule,
    MatTabsModule,
    MatInputModule,
    ErrorsFlexComponent,
    MatSelectModule,
    MatOptionModule,
    MatPaginatorModule,
    TableSelectComponent,
    CustomTableSelectComponent,
    TableBeComponent,
    BtnComponent,
    CustomTableBeComponent,
    CustomPaginatorComponent,
    TbBeComponent,
    TbFeComponent
  ],
  declarations: [
    CardDealingRulesComponent,
    AddCardDealingRulesComponent,
  ],
})
export class FeatureModule {}
