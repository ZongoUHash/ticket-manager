import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
  showEditModal: boolean = false;
  editForm = {
    titre: '',
    description: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.ticketService.getTicketById(id).subscribe(ticket => {
        this.ticket = ticket;
        this.selectedStatut = ticket?.statut;
        this.cdr.markForCheck();
        if (!this.ticket) {
          this.router.navigate(['/tickets']);
        }
      });
    }
  }

  openEditModal(): void {
    if (this.ticket) {
      this.editForm = {
        titre: this.ticket.titre,
        description: this.ticket.description
      };
      this.showEditModal = true;
    }
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  async saveEdit(): Promise<void> {
    if (this.ticket?.id && this.editForm.titre.trim() && this.editForm.description.trim()) {
      this.isSaving = true;
      this.cdr.markForCheck();
      try {
        await this.ticketService.updateTicket(this.ticket.id, {
          titre: this.editForm.titre,
          description: this.editForm.description,
          statut: this.ticket.statut
        });
        this.notificationService.showSuccess('Ticket modifié avec succès !');
        this.ticket.titre = this.editForm.titre;
        this.ticket.description = this.editForm.description;
        this.cdr.markForCheck();
        this.closeEditModal();
      } catch (error) {
        this.notificationService.showError('Vous n\'avez pas la permission de modifier ce ticket.');
        setTimeout(() => {
          this.isSaving = false;
          this.closeEditModal();
          this.cdr.markForCheck();
        }, 2000);
      }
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
      this.cdr.markForCheck();
      try {
        await this.ticketService.updateStatut(this.ticket.id, this.selectedStatut);
        this.notificationService.showSuccess('Statut modifié avec succès !');
        this.ticket.statut = this.selectedStatut;
        this.cdr.markForCheck();
        this.closeStatutModal();
        setTimeout(() => this.router.navigate(['/tickets']), 1500);
      } catch (error) {
        this.notificationService.showError('Vous n\'avez pas la permission de modifier ce ticket.');
        setTimeout(() => {
          this.isSaving = false;
          this.closeStatutModal();
          this.cdr.markForCheck();
        }, 2000);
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
