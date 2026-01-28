import { Injectable } from '@angular/core';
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

  showSuccess(text: string): void {
    this.notificationSubject.next({ type: 'success', text });
    setTimeout(() => this.notificationSubject.next(null), 3000);
  }

  showError(text: string): void {
    this.notificationSubject.next({ type: 'error', text });
    setTimeout(() => this.notificationSubject.next(null), 3000);
  }
}
