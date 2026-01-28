import { Injectable, NgZone } from '@angular/core';
import { Auth, signInWithEmailAndPassword, signOut, onAuthStateChanged, User as FirebaseUser } from '@angular/fire/auth';
import { BehaviorSubject, Observable } from 'rxjs';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null | undefined>(undefined);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private auth: Auth, private firestore: Firestore, private ngZone: NgZone) {
    this.ngZone.runOutsideAngular(() => {
      onAuthStateChanged(this.auth, async (firebaseUser) => {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(this.firestore, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            this.ngZone.run(() => {
              this.currentUserSubject.next({
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                role: userData['role'] || 'user'
              });
            });
          }
        } else {
          this.ngZone.run(() => {
            this.currentUserSubject.next(null);
          });
        }
      });
    });
  }

  login(email: string, password: string): Promise<boolean> {
    return signInWithEmailAndPassword(this.auth, email, password)
      .then(() => true)
      .catch(() => false);
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'admin';
  }

  getCurrentUser(): User | null | undefined {
    return this.currentUserSubject.value;
  }
}
