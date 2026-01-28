import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  type: 'success' | 'error';
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new BehaviorSubject<Notification | null>(null);
  public notification$ = this.notificationSubject.asObservable();

  constructor(private ngZone: NgZone) {}

  showSuccess(text: string): void {
    this.ngZone.run(() => {
      setTimeout(() => {
        this.notificationSubject.next({ type: 'success', text });
        setTimeout(() => this.notificationSubject.next(null), 3000);
      }, 0);
    });
  }

  showError(text: string): void {
    this.ngZone.run(() => {
      setTimeout(() => {
        this.notificationSubject.next({ type: 'error', text });
        setTimeout(() => this.notificationSubject.next(null), 3000);
      }, 0);
    });
  }
}
