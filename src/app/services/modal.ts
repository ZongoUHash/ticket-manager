import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ModalConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalSubject = new BehaviorSubject<ModalConfig | null>(null);
  private confirmSubject = new BehaviorSubject<boolean | null>(null);

  public modal$ = this.modalSubject.asObservable();
  public confirm$ = this.confirmSubject.asObservable();

  openConfirm(config: ModalConfig): Observable<boolean | null> {
    this.modalSubject.next(config);
    return this.confirm$;
  }

  confirm(): void {
    this.confirmSubject.next(true);
    this.close();
  }

  cancel(): void {
    this.confirmSubject.next(false);
    this.close();
  }

  private close(): void {
    this.modalSubject.next(null);
    this.confirmSubject.next(null);
  }
}
