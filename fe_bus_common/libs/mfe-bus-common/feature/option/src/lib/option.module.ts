import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ButtonFlexComponent } from 'button-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TableFlexComponent } from 'table-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { TableBeFlexComponent } from 'table-be-flex';
import { TitleFlexComponent } from 'title-flex';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TableBeComponent } from 'table-be';
import { optionRoutes } from './lib.routes';
import { OptionComponent } from './option/option.component';
import {
  CustomPaginatorComponent,
  TbBeCustomComponent,
} from 'custom-paginator';
import { SideBarFlexComponent } from 'side-bar-flex';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {BtnComponent} from "btn";
import {TbBeComponent} from "tb-be";

@NgModule({
  declarations: [OptionComponent],
    imports: [
        CommonModule,
        RouterModule.forChild(optionRoutes),
        HttpClientModule,
        ButtonFlexComponent,
        FormsModule,
        MatDialogModule,
        ReactiveFormsModule,
        MatButtonModule,
        TableFlexComponent,
        ErrorsFlexComponent,
        MatFormFieldModule,
        MatInputModule,
        MatExpansionModule,
        MatIconModule,
        TableBeFlexComponent,
        TitleFlexComponent,
        MatPaginatorModule,
        TableBeComponent,
        CustomPaginatorComponent,
        TbBeCustomComponent,
        SideBarFlexComponent,
        MatCheckboxModule,
        BtnComponent,
        TbBeComponent,
    ],
})
export class OptionModule {}
