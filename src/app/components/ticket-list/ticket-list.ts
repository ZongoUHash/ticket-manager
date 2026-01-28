import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket';
import { NotificationService } from '../../services/notification';
import { TicketFormComponent } from '../ticket-form/ticket-form';
import { Ticket } from '../../models/ticket';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TicketFormComponent],
  templateUrl: './ticket-list.html',
  styleUrl: './ticket-list.css'
})
export class TicketListComponent implements OnInit {
  tickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  searchTerm: string = '';
  isLoading: boolean = true;
  showDeleteModal: boolean = false;
  ticketToDelete: Ticket | null = null;
  isDeleting: boolean = false;
  activePopover: string | null = null;
  showEditModal: boolean = false;
  ticketToEdit: Ticket | null = null;

  constructor(
    private ticketService: TicketService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.isLoading = true;
    const subscription = this.ticketService.getTickets().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.isLoading = false;
        this.cdr.markForCheck();
        this.onSearch();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });

    setTimeout(() => {
      this.isLoading = false;
      this.cdr.markForCheck();
    }, 5000);
  }

  onSearch(): void {
    if (this.searchTerm.trim() === '') {
      this.filteredTickets = this.tickets;
    } else {
      this.filteredTickets = this.tickets.filter(ticket =>
        ticket.titre.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  togglePopover(ticketId: string | undefined): void {
    if (!ticketId) return;
    this.activePopover = this.activePopover === ticketId ? null : ticketId;
  }

  closePopover(): void {
    this.activePopover = null;
  }

  openEditModal(ticket: Ticket): void {
    this.ticketToEdit = ticket;
    this.showEditModal = true;
    this.closePopover();
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.ticketToEdit = null;
  }

  onEditSaved(): void {
    this.closeEditModal();
    this.loadTickets();
  }

  openDeleteModal(ticket: Ticket): void {
    this.ticketToDelete = ticket;
    this.showDeleteModal = true;
    this.closePopover();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.ticketToDelete = null;
    this.isDeleting = false;
    this.cdr.markForCheck();
  }

  async confirmDelete(): Promise<void> {
    if (this.ticketToDelete?.id) {
      this.isDeleting = true;
      this.cdr.markForCheck();
      
      try {
        await this.ticketService.deleteTicket(this.ticketToDelete.id);
        this.notificationService.showSuccess('Ticket supprimé avec succès !');
        this.closeDeleteModal();
        this.loadTickets();
      } catch (error) {
        this.notificationService.showError('Vous n\'avez pas la permission de supprimer ce ticket.');
        setTimeout(() => {
          this.isDeleting = false;
          this.closeDeleteModal();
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
