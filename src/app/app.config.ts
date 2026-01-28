import { ApplicationConfig, provideBrowserGlobalErrorListeners, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { AuthService } from './services/auth';
import { skipWhile } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';

const firebaseConfig = {
  apiKey: "AIzaSyDC3LDZYWevCwjJUVG7G7d8AlzPVsGBbks",
  authDomain: "ticket-manager-bd7c8.firebaseapp.com",
  projectId: "ticket-manager-bd7c8",
  storageBucket: "ticket-manager-bd7c8.firebasestorage.app",
  messagingSenderId: "935437922773",
  appId: "1:935437922773:web:5e13822b0682cfd4f5cd5c"
};

function initializeAuth(authService: AuthService) {
  return async () => {
    await firstValueFrom(
      authService.currentUser$.pipe(
        skipWhile(user => user === undefined)
      )
    );
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      deps: [AuthService],
      multi: true
    }
  ]
};
