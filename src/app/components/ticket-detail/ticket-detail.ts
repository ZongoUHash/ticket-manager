import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket';
import { NotificationService } from '../../services/notification';
import { Ticket } from '../../models/ticket';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './ticket-detail.html',
  styleUrl: './ticket-detail.css'
})
export class TicketDetailComponent implements OnInit {
  ticket: Ticket | undefined;
  selectedStatut: Ticket['statut'] | undefined;
  isSaving: boolean = false;
  showStatutModal: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.ticketService.getTicketById(id).subscribe(ticket => {
        this.ticket = ticket;
        this.selectedStatut = ticket?.statut;
        if (!this.ticket) {
          this.router.navigate(['/tickets']);
        }
      });
    }
  }

  openStatutModal(): void {
    this.selectedStatut = this.ticket?.statut;
    this.showStatutModal = true;
  }

  closeStatutModal(): void {
    this.showStatutModal = false;
  }

  selectStatut(newStatut: Ticket['statut']): void {
    this.selectedStatut = newStatut;
  }

  async saveStatut(): Promise<void> {
    if (this.ticket?.id && this.selectedStatut && this.selectedStatut !== this.ticket.statut) {
      this.isSaving = true;
      try {
        await this.ticketService.updateStatut(this.ticket.id, this.selectedStatut);
        this.notificationService.showSuccess('Statut modifié avec succès !');
        this.ticket.statut = this.selectedStatut;
        this.closeStatutModal();
        setTimeout(() => this.router.navigate(['/tickets']), 1500);
      } catch (error) {
        this.notificationService.showError('Erreur lors de la modification du statut.');
        this.isSaving = false;
        console.error('Erreur:', error);
      }
    }
  }

  getStatutLabel(statut: string): string {
    const labels: any = {
      'a-faire': 'À faire',
      'en-cours': 'En cours',
      'termine': 'Terminé'
    };
    return labels[statut] || statut;
  }

  getStatutClass(statut: string): string {
    return `statut-${statut}`;
  }
}
