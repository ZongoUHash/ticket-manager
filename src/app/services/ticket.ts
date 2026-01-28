import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Ticket } from '../models/ticket';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  getTickets(): Observable<Ticket[]> {
    return new Observable(observer => {
      const currentUser = this.authService.getCurrentUser();
      
      if (!currentUser) {
        observer.next([]);
        observer.complete();
        return;
      }

      // Créer une query qui filtre par createdBy côté serveur
      const q = currentUser.role === 'admin' 
        ? query(collection(this.firestore, 'tickets'))
        : query(collection(this.firestore, 'tickets'), where('createdBy', '==', currentUser.id));

      let firstEmission = true;
      const unsubscribe = onSnapshot(q, snapshot => {
        const tickets = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          dateCreation: doc.data()['dateCreation']?.toDate?.() || new Date()
        } as Ticket));

        observer.next(tickets);
        if (firstEmission) {
          observer.complete();
          firstEmission = false;
        }
      }, error => {
        console.error('Erreur lors du chargement des tickets:', error);
        observer.next([]);
        observer.complete();
      });
      return () => unsubscribe();
    });
  }

  getTicketById(id: string): Observable<Ticket | undefined> {
    return new Observable(observer => {
      const q = query(collection(this.firestore, 'tickets'));
      let firstEmission = true;
      const unsubscribe = onSnapshot(q, snapshot => {
        const ticket = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data(),
            dateCreation: doc.data()['dateCreation']?.toDate?.() || new Date()
          } as Ticket))
          .find(t => t.id === id);
        observer.next(ticket);
        if (firstEmission) {
          observer.complete();
          firstEmission = false;
        }
      }, error => {
        observer.next(undefined);
        observer.complete();
      });
      return () => unsubscribe();
    });
  }

  async addTicket(ticket: Omit<Ticket, 'id' | 'dateCreation' | 'createdBy'>): Promise<void> {
    const currentUser = this.authService.getCurrentUser();
    const newTicket = {
      ...ticket,
      dateCreation: new Date(),
      createdBy: currentUser?.id || ''
    };
    await addDoc(collection(this.firestore, 'tickets'), newTicket);
  }

  async updateTicket(id: string, ticket: Omit<Ticket, 'id' | 'dateCreation' | 'createdBy'>): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await updateDoc(ticketDoc, ticket);
  }

  async updateStatut(id: string, statut: Ticket['statut']): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await updateDoc(ticketDoc, { statut });
  }

  async deleteTicket(id: string): Promise<void> {
    const ticketDoc = doc(this.firestore, 'tickets', id);
    await deleteDoc(ticketDoc);
  }
}
