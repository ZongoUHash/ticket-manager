import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  collection,
  getDocs,
  query
} from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { Ticket } from '../models/ticket';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  // Récupérer tous les tickets
  getTickets(): Observable<Ticket[]> {
    return from(getDocs(query(collection(this.firestore, 'tickets')))).pipe(
      map(snapshot => snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateCreation: doc.data()['dateCreation']?.toDate?.() || new Date()
      } as Ticket)))
    );
  }

  // Récupérer un ticket par ID
  getTicketById(id: string): Observable<Ticket | undefined> {
    return this.getTickets().pipe(
      map(tickets => tickets.find(t => t.id === id))
    );
  }

  // Ajouter un ticket
  async addTicket(ticket: Omit<Ticket, 'id' | 'dateCreation' | 'createdBy'>): Promise<void> {
    const currentUser = this.authService.getCurrentUser();
    const newTicket = {
      ...ticket,
      dateCreation: new Date(),
      createdBy: currentUser?.id || ''
    };
    await addDoc(collection(this.firestore, 'tickets'), newTicket);
  }

  // Mettre à jour un ticket
  async updateTicket(id: string, ticket: Omit<Ticket, 'id' | 'dateCreation' | 'createdBy'>): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await updateDoc(ticketDoc, ticket);
  }

  // Mettre à jour le statut
  async updateStatut(id: string, statut: Ticket['statut']): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await updateDoc(ticketDoc, { statut });
  }

  // Rechercher par titre
  searchByTitre(terme: string): Observable<Ticket[]> {
    return this.getTickets().pipe(
      map(tickets => tickets.filter(t => 
        t.titre.toLowerCase().includes(terme.toLowerCase())
      ))
    );
  }

  // Supprimer un ticket
  async deleteTicket(id: string): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await deleteDoc(ticketDoc);
  }
}
