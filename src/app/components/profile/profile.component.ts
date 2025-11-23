import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { UserService, UserProfile } from '../../services/user.service';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule], 
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profile: UserProfile | null = null;
  reservationCount: number = 0;
  isLoading = true;
  errorMessage = '';
  successMessage = '';

  isEditMode = false;
  editEmail = '';
  editAge = 0;

  constructor(
    private userService: UserService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    
    this.userService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
        this.editEmail = data.email;
        this.editAge = data.age;
        this.loadReservationCount();
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement du profil';
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  loadReservationCount(): void {
    this.reservationService.getMyReservations().subscribe({
      next: (reservations) => {
        this.reservationCount = reservations.length;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des réservations:', err);
        this.reservationCount = 0;
        this.isLoading = false;
      }
    });
  }

  isAdmin(): boolean {
    return this.profile?.roles.includes('ROLE_ADMIN') || false;
  }

  enableEditMode(): void {
    this.isEditMode = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEdit(): void {
    this.isEditMode = false;
    if (this.profile) {
      this.editEmail = this.profile.email;
      this.editAge = this.profile.age;
    }
    this.errorMessage = '';
  }

  saveProfile(): void {
    if (!this.editEmail || this.editAge <= 0) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.userService.updateProfile(this.editEmail, this.editAge).subscribe({
      next: (updatedProfile) => {
        this.profile = updatedProfile;
        this.isEditMode = false;
        this.successMessage = '✅ Profil mis à jour avec succès !';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erreur lors de la mise à jour';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }
}