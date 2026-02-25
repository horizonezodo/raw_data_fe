// import { Injectable } from '@angular/core';
// import Keycloak from 'keycloak-js';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { LocalStorageEnum } from '../enums';
// import { environment } from 'environment';
//
// @Injectable({
//   providedIn: 'root'
// })
// export class KeycloakService {
//
//   private _keycloak: Keycloak | undefined;
//   // currentUser$: Observable<any>;
//   // currentUserSubject: BehaviorSubject<any>;
//
//   constructor() {
//     // this.currentUserSubject = new BehaviorSubject<any>(undefined);
//     // this.currentUser$ = this.currentUserSubject.asObservable();
//   }
//
//   get keycloak() {
//     if (!this._keycloak) {
//       // this._keycloak = new Keycloak({
//       //   url: environment.urlKeycloak,
//       //   realm: environment.realm,
//       //   clientId: environment.client_id
//       // });
//     }
//     return this._keycloak;
//   }
//
//   async init() {
//     const authenticated = await this.keycloak.init({
//       onLoad: 'login-required',
//       checkLoginIframe: false
//     });
//
//     if (authenticated) {
//       if (this.checkTokenInValid()) {
//         this.saveToken();
//         this.saveTimeRefreshToken();
//       }
//       await this.tokenRefresh();
//       // const user = await this.keycloak.loadUserProfile();
//       // this.currentUserSubject.next(user);
//     }
//
//   }
//
//
//   saveToken() {
//     const accessToken = this.keycloak.token;
//     const timeToken = this.keycloak.tokenParsed?.exp;
//     localStorage.setItem(LocalStorageEnum.Token, accessToken || '');
//     localStorage.setItem(LocalStorageEnum.TimeToken, String(timeToken || ''));
//
//   }
//
//   saveTimeRefreshToken() {
//     const timeRefreshToken = this.keycloak?.refreshTokenParsed?.exp;
//     localStorage.setItem(LocalStorageEnum.TimeRefreshToken, String(timeRefreshToken || ''));
//   }
//
//   login() {
//     this.clearToken();
//     return this.keycloak.login();
//   }
//
//   logout() {
//     this.clearToken();
//     return this.keycloak.logout({ redirectUri: environment.url });
//   }
//
//   checkTokenInValid() {
//     return (!this.getToken() || this.getTimeToken() != 0 || this.getTimeRefreshToken() !=0);
//   }
//
//   getToken() {
//     return localStorage.getItem(LocalStorageEnum.Token);
//   }
//
//   getTimeToken() {
//     const timeToken = localStorage.getItem(LocalStorageEnum.TimeToken);
//     if (timeToken) {
//       return parseInt(timeToken);
//     }
//     return 0;
//   }
//
//   getTimeRefreshToken() {
//     const currentTime = new Date().getTime() / 1000;
//     const timeRefreshToken = localStorage.getItem(LocalStorageEnum.TimeRefreshToken);
//     if (timeRefreshToken) {
//       return (parseInt(timeRefreshToken) - parseInt(String(currentTime)));
//     }
//     return 0;
//   }
//
//
//   private async tokenRefresh() {
//     const currentTime = new Date().getTime() / 1000;
//     const tokenTime = this.getTimeToken() - currentTime - 60;
//     const refreshTokenTime = this.getTimeRefreshToken();
//     if (tokenTime > 0 && refreshTokenTime > 30) {
//       setTimeout(async () => {
//         try {
//           const refreshed = await this.keycloak.updateToken(180);
//           if (refreshed) {
//             this.saveToken();
//             await this.tokenRefresh();
//           } else {
//             alert('token hết hạn');
//             await this.logout();
//           }
//         } catch (err) {
//           console.error('Failed to refresh token', err);
//           await this.logout();
//         }
//       }, tokenTime * 1000);
//     } else {
//       alert('token hết hạn');
//       await this.logout();
//     }
//   }
//
//   clearToken() {
//     localStorage.removeItem(LocalStorageEnum.Token);
//     localStorage.removeItem(LocalStorageEnum.TimeToken);
//     localStorage.removeItem(LocalStorageEnum.TimeRefreshToken);
//   }
//
//
// }
//
//
//
