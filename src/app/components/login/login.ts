import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  async onLogin(): Promise<void> {
    this.error = '';
    this.loading = true;

    if (!this.email || !this.password) {
      this.error = 'Veuillez remplir tous les champs';
      this.loading = false;
      return;
    }

    try {
      const success = await this.authService.login(this.email, this.password);
      
      if (success) {
        // Attendre que l'utilisateur soit chargé
        this.authService.currentUser$
          .pipe(
            filter(user => user !== null),
            take(1)
          )
          .subscribe(user => {
            this.router.navigate([user?.role === 'admin' ? '/admin' : '/tickets']);
          });
      } else {
        this.error = 'Email ou mot de passe invalide';
        this.loading = false;
      }
    } catch (err) {
      this.error = 'Erreur de connexion';
      this.loading = false;
    }
  }
}
