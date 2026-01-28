export interface Ticket {
  id?: string;
  titre: string;
  description: string;
  statut: 'a-faire' | 'en-cours' | 'termine';
  dateCreation: Date;
  createdBy: string;
}
