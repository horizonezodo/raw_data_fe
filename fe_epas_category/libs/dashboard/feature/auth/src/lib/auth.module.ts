import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthComponent } from './auth.component';
import { LogoutComponent } from './logout/logout.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { authRoutes } from './lib.routes';
import { LoginComponent } from './login/login.component';
import { SelectLanguageComponent } from './select-language/select-language.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { CaptchaComponent } from './captcha/captcha.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { TransactionBranchComponent } from './transaction-branch/transaction-branch.component';
import { BtnComponent } from 'btn';
import { TbBeComponent } from 'tb-be';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(authRoutes),
    SelectLanguageComponent,
    BtnComponent,
    TbBeComponent,
    MatDialogModule,
  ],

  declarations: [
    AuthComponent,
    LogoutComponent,
    LoginComponent,
    ForgotPasswordComponent,
    CaptchaComponent,
    ResetPasswordComponent,
    TransactionBranchComponent,
  ],
  exports: [],
})
export class AuthModule {}
