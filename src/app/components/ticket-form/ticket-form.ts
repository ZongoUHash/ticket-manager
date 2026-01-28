import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketService } from '../../services/ticket';
import { NotificationService } from '../../services/notification';
import { Ticket } from '../../models/ticket';

@Component({
  selector: 'app-ticket-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ticket-form.html',
  styleUrl: './ticket-form.css'
})
export class TicketFormComponent implements OnInit {
  @Input() ticket: Ticket | null = null;
  @Output() saved = new EventEmitter<void>();

  form = {
    titre: '',
    description: '',
    statut: 'a-faire' as Ticket['statut']
  };

  isSubmitting = false;
  isEditMode = false;
  ticketId: string | null = null;

  constructor(
    private ticketService: TicketService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.ticket) {
      this.isEditMode = true;
      this.ticketId = this.ticket.id || null;
      this.form = {
        titre: this.ticket.titre,
        description: this.ticket.description,
        statut: this.ticket.statut
      };
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.titre.trim() && this.form.description.trim()) {
      this.isSubmitting = true;
      try {
        if (this.isEditMode && this.ticketId) {
          await this.ticketService.updateTicket(this.ticketId, this.form);
          this.notificationService.showSuccess('Ticket modifié avec succès !');
          this.isSubmitting = false;
          this.saved.emit();
        } else {
          await this.ticketService.addTicket(this.form);
          this.notificationService.showSuccess('Ticket créé avec succès !');
          setTimeout(() => this.router.navigate(['/tickets']), 1500);
        }
      } catch (error) {
        this.notificationService.showError('Vous n\'avez pas la permission de modifier ce ticket.');
        setTimeout(() => {
          this.isSubmitting = false;
          this.saved.emit();
        }, 2000);
      }
    }
  }

  onCancel(): void {
    if (this.isEditMode) {
      this.saved.emit();
    } else {
      this.router.navigate(['/tickets']);
    }
  }
}
