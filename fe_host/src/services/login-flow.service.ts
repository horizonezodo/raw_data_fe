import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ConfirmDialogComponent, MODAL_SIZE, ToastService } from '@epas/core';
import { Observable, of } from 'rxjs';
import { map, switchMap, take, tap, catchError } from 'rxjs/operators';

import { ResourceMappingDto, Setting } from '../models';
import { AuthService, LoginInfo } from './auth.service';
import { SettingService } from './setting.service';
import { TransactionBranchComponent } from '../components/auth/transaction-branch/transaction-branch.component';
import { WebsocketService } from './websocket.service';
import { URL_WEBSOCKET } from '../constants';
import { SocketMessage } from '../models/socket.interface';
import { getLocalWithTTL } from '../utils';

export type LoginFlowResult = 'completed' | 'cancelled';

@Injectable({
  providedIn: 'root',
})
export class LoginFlowService {
  private readonly authService = inject(AuthService);
  private readonly settingService = inject(SettingService);
  private readonly dialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly websocketService = inject(WebsocketService);

  complete(username: string): Observable<LoginFlowResult> {
    this.websocketService.close();

    const accessToken = this.authService.getAccessToken();
    if (!accessToken) {
      this.toastService.showError('Không có token đăng nhập', 'Lỗi');
      return of('cancelled' as LoginFlowResult);
    }

    // Kiểm tra session setting từ localStorage
    const CACHE_KEY = 'layout_settings';
    const cachedData = getLocalWithTTL<Record<string, string>>(CACHE_KEY);
    const isSessionEnabled = cachedData?.['session'] === '1';

    // ========== 1. SOCKET LOGIN FLOW ==========
    if (isSessionEnabled) {
      return this.waitLoginApproval().pipe(
        switchMap((approved) => {
          if (!approved) {
            return of('cancelled' as LoginFlowResult);
          }

          // ========== 2. CHECK SETTING SelectBranch ==========
          return this.settingService.getSetting(['SelectBranch'], accessToken).pipe(
            catchError(() => {
              return of([{ settingCode: 'SelectBranch', settingValue: '1' }] as Setting[]);
            }),
            switchMap((settings) => {
              const selectBranchSetting = settings.find((s) => s.settingCode === 'SelectBranch');
              const isSelectBranchEnabled = selectBranchSetting?.settingValue === '1';

              if (isSelectBranchEnabled) {
                return this.handleBranchSelectionFlow(accessToken, username);
              }
              return this.handleSkipBranchSelection(username);
            }),
          );
        }),
      );
    } else {
      // Bỏ qua socket flow, chuyển thẳng đến SelectBranch
      return this.settingService.getSetting(['SelectBranch'], accessToken).pipe(
        catchError((err) => {
          return of([{ settingCode: 'SelectBranch', settingValue: '1' }] as Setting[]);
        }),
        switchMap((settings) => {
          const selectBranchSetting = settings.find((s) => s.settingCode === 'SelectBranch');
          const isSelectBranchEnabled = selectBranchSetting?.settingValue === '1';

          if (isSelectBranchEnabled) {
            return this.handleBranchSelectionFlow(accessToken, username);
          }
          return this.handleSkipBranchSelection(username);
        }),
      );
    }
  }

  // ========= SOCKET FLOW =========
  private waitLoginApproval(): Observable<boolean> {
    return new Observable<boolean>((observer) => {
      const ws$ = this.websocketService.connect(URL_WEBSOCKET);

      const sub = ws$.subscribe({
        next: (se: SocketMessage) => {
          if (!se) return;
          if (se.type === 'LOGIN_SUCCESS') {
            observer.next(true);
            observer.complete();
            return;
          }

          if (se.type === 'FORCE_LOGIN_OK') {
            observer.next(true);
            observer.complete();
            return;
          }

          if (se.type === 'DUPLICATE_LOGIN') {
            const dialogRef = this.dialog.open(ConfirmDialogComponent, {
              ...MODAL_SIZE.MEDIUM,
              data: {
                title: 'Thông báo',
                message: se.message,
                confirmText: 'Đăng nhập',
                cancelText: 'Hủy',
              },
            });

            dialogRef.afterClosed().subscribe((res) => {
              if (res) {
                this.websocketService.send({ type: 'FORCE_LOGIN' });
              } else {
                this.websocketService.send({ type: 'CANCEL_LOGIN' });
                observer.next(false);
                observer.complete();
              }
            });

            return;
          }

          if (se.type === 'LOGOUT') {
            this.toastService.showError(
              'Tài khoản của bạn đã đăng nhập ở nơi khác. Phiên hiện tại đã bị đăng xuất.',
              'Đã đăng xuất',
            );

            this.websocketService.close();
            this.authService.clearTemporaryTokens();
            this.authService.isLoggedInSubject.next(false);
            this.router.navigate(['/auth/login']);

            observer.next(false);
            observer.complete();
          }
        },
        error: (err) => {
          observer.next(false);
          observer.complete();
        },
        complete: () => {
          observer.next(false);
          observer.complete();
        },
      });

      return () => sub.unsubscribe();
    }).pipe(take(1));
  }

  // ========= FLOW CHỌN NHÁNH =========
  private handleBranchSelectionFlow(
    accessToken: string,
    username: string,
  ): Observable<LoginFlowResult> {
    return this.authService.listBranch(accessToken).pipe(
      switchMap((branches) => {
        if (!branches?.length) {
          this.toastService.showError('Không có thông tin chi nhánh', 'Lỗi');
          this.authService.clearTemporaryTokens();
          return of('cancelled' as LoginFlowResult);
        }

        return this.resolveBranchSelection(branches).pipe(
          switchMap((selected) => {
            if (!selected) {
              this.authService.clearTemporaryTokens();
              return of('cancelled' as LoginFlowResult);
            }

            const currentToken = this.authService.getAccessToken();

            return this.authService
              .updateBranch(selected.resourceCode, currentToken || accessToken)
              .pipe(
                tap(() => {
                  this.authService.storeTokens();
                  this.finalize(username, selected);
                }),
                map(() => 'completed' as LoginFlowResult),
              );
          }),
        );
      }),
    );
  }

  // ========= FLOW BỎ CHỌN NHÁNH =========
  private handleSkipBranchSelection(username: string): Observable<LoginFlowResult> {
    this.authService.storeTokens();
    this.finalize(username, null);

    return of('completed' as LoginFlowResult);
  }

  private resolveBranchSelection(
    branches: ResourceMappingDto[],
  ): Observable<ResourceMappingDto | null> {
    if (branches.length === 1) {
      return of(branches[0]);
    }

    const dialogRef = this.dialog.open(TransactionBranchComponent, {
      autoFocus: false,
      ...MODAL_SIZE.MEDIUM,
      data: { dtoMapping: branches },
    });

    return dialogRef.afterClosed().pipe(take(1));
  }

  private finalize(username: string, branch: ResourceMappingDto | null) {
    const dataLogin: LoginInfo = {
      username,
      resource: branch as ResourceMappingDto,
    };

    this.authService.setLoginInfo(dataLogin);
    this.authService.isLoggedInSubject.next(true);

    setTimeout(() => {
      this.router.navigate(['/']);
    }, 500);

    this.toastService.showSuccess('Đăng nhập thành công', 'Thành công');
  }
}
