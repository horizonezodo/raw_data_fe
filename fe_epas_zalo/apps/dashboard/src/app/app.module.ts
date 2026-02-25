import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { HttpClientInMemoryWebApiModule } from 'angular-in-memory-web-api';
import { ClipboardModule } from 'ngx-clipboard';
import { TranslateModule } from '@ngx-translate/core';
import { InlineSVGModule } from 'ng-inline-svg-2';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';


import { FakeAPIService } from './_fake';
import { RouterModule } from '@angular/router';
import { environment } from '@env/environment';
import { MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrModule } from 'ngx-toastr';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { RemotesModuleService } from '@mfe/service-common';
import { defaultRoutes } from './_metronic/layout/layout-routing.module';
import { loadRemoteModule } from '@nx/angular/mf';
import { KeycloakAngularModule } from 'keycloak-angular';
import { HttpErrorsInterceptor } from 'core';
import { authGuard, AuthService } from 'admin/data-access';


export function appInitializer(authService: AuthService): () => Promise<void> {
  return () => authService.init();
}


export function initializeRoutes(remoteModulesService: RemotesModuleService): () => Promise<any> {
  return async () => {
    const remoteModules = await remoteModulesService.loadRemoteModules();
    let additionalRoutes = remoteModules.map((route: any) => ({
      path: route.path,
      canActivate: [authGuard],
      loadChildren: () =>
        loadRemoteModule(route.remoteName, './Module').then((m) => m.RemoteEntryModule)
    }));
    defaultRoutes.push(...additionalRoutes);
  };
}


@NgModule({
  declarations: [AppComponent],
  imports: [
    RouterModule,
    BrowserModule,
    BrowserAnimationsModule,
    TranslateModule.forRoot(),
    HttpClientModule,
    ClipboardModule,
    environment.isMockEnabled
      ? HttpClientInMemoryWebApiModule.forRoot(FakeAPIService, {
        passThruUnknownUrl: true,
        dataEncapsulation: false
      })
      : [],
    AppRoutingModule,
    InlineSVGModule.forRoot(),
    NgbModule,
    MatDialogModule,
    CommonModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatMomentDateModule,
    MatDialogModule,
    KeycloakAngularModule,


    ToastrModule.forRoot({
      timeOut: 2000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true
    })


  ],
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializer,
      multi: true,
      deps: [AuthService],
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorsInterceptor,
      multi: true
    },
    {
      provide: APP_INITIALIZER,
      useFactory: initializeRoutes,
      deps: [RemotesModuleService],
      multi: true
    }

  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}
