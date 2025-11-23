import { Event } from './event.model';

export interface Reservation {
  id?: number;
  seats: number;
  reservationDate: string;
  event?: Event;
  eventId?: number;
  userId?: number;
}