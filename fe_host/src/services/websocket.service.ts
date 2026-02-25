import { inject, Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable, retry, shareReplay, timer } from 'rxjs';
import { delayWhen, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { SocketMessage } from '../models/socket.interface';
import { getOrCreateDriverId } from '../utils';

@Injectable({ providedIn: 'root' })
export class WebsocketService {
  private socket$?: WebSocketSubject<any>;
  private shared$?: Observable<any>;
  private readonly authService = inject(AuthService);

  private heartbeatHandle: any;
  private manualClose = false;
  private reconnectAttempts = 0;

  /**
   * Connect WebSocket:
   * - Không truyền token trên query string
   * - Truyền token vào header Sec-WebSocket-Protocol (subprotocol)
   *   => protocol: ['jwt', `jwt.${token}`]
   *
   * Lưu ý BE phải support subprotocol "jwt" (handler implements SubProtocolCapable trả về ["jwt"])
   */
  connect(url: string): Observable<any> {
    // Đã có socket đang mở → dùng lại
    if (this.socket$ && !this.socket$.closed && this.shared$) {
      return this.shared$;
    }

    this.manualClose = false;

    const token = this.authService.getAccessToken();
    if (!token) {
      throw new Error('Missing access token for WebSocket connect');
    }

    const driverId = getOrCreateDriverId(); // ✅ lấy lại như code cũ
    const wsUrl = `${url}?driverId=${encodeURIComponent(driverId)}`;

    // Tạo WebSocketSubject
    this.socket$ = webSocket({
      url: wsUrl, // ✅ ví dụ: ws://localhost:8301/api/ws  (KHÔNG ?token=...)
      // ✅ Đẩy token vào header Sec-WebSocket-Protocol
      // Server phải chọn được protocol "jwt"
      protocol: ['jwt', `jwt.${token}`],

      deserializer: (e) => JSON.parse(e.data),
      serializer: (v) => JSON.stringify(v),

      openObserver: {
        next: () => {
          this.reconnectAttempts = 0;
        },
      },

      closeObserver: {
        next: () => {
          // bị server/mạng đóng, nếu không manualClose thì retry sẽ xử lý
        },
      },
    });

    // Stream chia sẻ + auto retry reconnect
    this.shared$ = this.socket$.pipe(
      retry({
        delay: (errors) =>
          errors.pipe(
            tap(() => {
              // có thể log err nếu muốn
            }),
            delayWhen(() => {
              if (this.manualClose) return timer(0);

              this.reconnectAttempts++;
              const delaySec = Math.min(30, Math.pow(2, this.reconnectAttempts));

              return timer(delaySec * 1000);
            }),
          ),
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    // Tự subscribe để kích hoạt stream (optional)
    this.shared$.subscribe({
      next: () => {},
      error: () => {},
      complete: () => {},
    });

    this.startHeartbeat();

    return this.shared$;
  }

  private startHeartbeat() {
    this.stopHeartbeat();

    this.heartbeatHandle = setInterval(() => {
      if (this.socket$ && !this.socket$.closed) {
        this.socket$.next({ type: 'PING' } as SocketMessage);
      }
    }, 10_000);
  }

  private stopHeartbeat() {
    if (this.heartbeatHandle) {
      clearInterval(this.heartbeatHandle);
      this.heartbeatHandle = null;
    }
  }

  send(msg: any) {
    if (!this.socket$ || this.socket$.closed) return;
    this.socket$.next(msg);
  }

  close() {
    this.manualClose = true;

    this.stopHeartbeat();

    if (this.socket$ && !this.socket$.closed) {
      this.socket$.complete();
    }

    this.socket$ = undefined;
    this.shared$ = undefined;
  }
}
