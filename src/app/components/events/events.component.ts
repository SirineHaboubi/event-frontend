import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit {
  events: any[] = [];
  participants: any[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  isAdmin = false;

  seatsToReserve: { [key: number]: number } = {};

  showCreateModal = false;
  newEvent = {
    title: '',
    description: '',
    date: '',
    location: '',
    capacity: 0
  };

  showEditModal = false;
  editingEvent: any = null;
  editEvent = {
    title: '',
    description: '',
    date: '',
    location: '',
    capacity: 0
  };

  showParticipantsModal = false;
  selectedEventId: number | null = null;
  selectedEventForParticipants: any = null;
  totalSeatsReserved = 0;

  showDeleteModal = false;
  eventToDelete: any = null;

  constructor(
    private eventService: EventService,
    private reservationService: ReservationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.loadEvents();
  }

  loadEvents(): void {
    this.isLoading = true;
    this.eventService.getAllEvents().subscribe({
      next: (data: any) => {
        this.events = data;
        this.events.forEach(event => {
          if (!this.seatsToReserve[event.id]) {
            this.seatsToReserve[event.id] = 1;
          }
        });
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Erreur lors du chargement des événements';
        this.isLoading = false;
      }
    });
  }

  openCreateModal(): void {
    this.showCreateModal = true;
    this.resetNewEvent();
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.resetNewEvent();
  }

  resetNewEvent(): void {
    this.newEvent = {
      title: '',
      description: '',
      date: '',
      location: '',
      capacity: 0
    };
  }

  createEvent(): void {
    if (!this.newEvent.title || !this.newEvent.date || !this.newEvent.location || this.newEvent.capacity <= 0) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.eventService.createEvent(this.newEvent).subscribe({
      next: (event: any) => {
        this.successMessage = '✅ Événement créé avec succès !';
        this.loadEvents();
        this.closeCreateModal();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err: any) => {
        this.errorMessage = 'Erreur lors de la création';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  openEditModal(event: any): void {
    this.editingEvent = event;
    this.editEvent = {
      title: event.title,
      description: event.description,
      date: event.date.substring(0, 16),
      location: event.location,
      capacity: event.capacity
    };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingEvent = null;
  }

  updateEvent(): void {
    if (!this.editEvent.title || !this.editEvent.date || !this.editEvent.location || this.editEvent.capacity <= 0) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.eventService.updateEvent(this.editingEvent.id, this.editEvent).subscribe({
      next: (updatedEvent: any) => {
        this.successMessage = '✅ Événement modifié avec succès !';
        this.loadEvents();
        this.closeEditModal();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err: any) => {
        this.errorMessage = 'Erreur lors de la modification';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  openDeleteModal(event: any): void {
    this.eventToDelete = event;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.eventToDelete = null;
  }

  confirmDelete(): void {
    if (this.eventToDelete) {
      this.eventService.deleteEvent(this.eventToDelete.id).subscribe({
        next: () => {
          this.successMessage = '✅ Événement supprimé !';
          this.loadEvents();
          this.closeDeleteModal();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err: any) => {
          this.errorMessage = 'Erreur lors de la suppression';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  reserveEvent(eventId: number): void {
    const seats = this.seatsToReserve[eventId] || 1;

    if (seats <= 0) {
      this.errorMessage = 'Le nombre de places doit être supérieur à 0';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    const available = this.getAvailableSpots(this.events.find(e => e.id === eventId));
    if (seats > available) {
      this.errorMessage = `Seulement ${available} place(s) disponible(s)`;
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.reservationService.createReservation(eventId, seats).subscribe({
      next: () => {
        this.successMessage = `✅ ${seats} place(s) réservée(s) avec succès !`;
        this.seatsToReserve[eventId] = 1;
        this.loadEvents();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err: any) => {
        this.errorMessage = err.error?.error || 'Erreur lors de la réservation';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  viewParticipants(event: any): void {
    this.selectedEventForParticipants = event;
    this.openParticipantsModal(event.id);
  }

  openParticipantsModal(eventId: number): void {
    this.selectedEventId = eventId;
    this.showParticipantsModal = true;
    this.loadParticipants(eventId);
  }

  closeParticipantsModal(): void {
    this.showParticipantsModal = false;
    this.selectedEventId = null;
    this.selectedEventForParticipants = null;
    this.participants = [];
    this.totalSeatsReserved = 0;
  }

  loadParticipants(eventId: number): void {
    this.eventService.getEventParticipants(eventId).subscribe({
      next: (data: any) => {
        this.participants = data;
        this.totalSeatsReserved = this.participants.reduce((total: number, p: any) => total + (p.seats || 1), 0);
      },
      error: (err: any) => {
        console.error('Erreur participants:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getAvailableSpots(event: any): number {
    return event.capacity - (event.reservedCount || 0);
  }

  isEventFull(event: any): boolean {
    return this.getAvailableSpots(event) <= 0;
  }
}