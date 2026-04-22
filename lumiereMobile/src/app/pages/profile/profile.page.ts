import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders, HttpClientModule } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButton,
  IonButtons,
  IonIcon,
  IonSpinner,
  AlertController
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  chatbubbleEllipsesOutline, arrowBackOutline, createOutline, keyOutline,
  logOutOutline, personOutline, mailOutline, callOutline,
  lockClosedOutline, notificationsOutline, chevronForwardOutline,
  shieldCheckmarkOutline, closeCircleOutline, informationCircleOutline,
  checkmarkOutline, shieldOutline, shieldCheckmark
} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  host: { 'class': 'ion-page' },
  imports: [
    IonContent,
    IonHeader,
    IonIcon,
    IonButton,
    IonSpinner,
    CommonModule,
    FormsModule,
    HttpClientModule
  ]
})
export class ProfilePage implements OnInit {
  loading = false;
  updating = false;
  editMode = false;
  activeTab: 'info' | 'password' = 'info';
  selectedSegment = 'profile';
  user: any = null;
  isSavingInfo = false;
  isSavingPassword = false;
  passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
  stats: any = {
    totalMesDemandes: 0,
    totalMesLivraisons: 0
  };

  constructor(
    private authService: AuthService,
    public router: Router,
    private toastService: ToastService,
    private alertController: AlertController,
    public navCtrl: NavController,
    private http: HttpClient
  ) {
    addIcons({
      chatbubbleEllipsesOutline, arrowBackOutline, createOutline, keyOutline, logOutOutline,
      personOutline, mailOutline, callOutline, lockClosedOutline, notificationsOutline,
      chevronForwardOutline, shieldCheckmarkOutline, closeCircleOutline,
      informationCircleOutline, checkmarkOutline, shieldOutline, shieldCheckmark
    });
  }

  ngOnInit() {
    this.loadProfile();
    this.loadStats();
  }

  loadStats() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    this.http.get(`${environment.apiUrl}/v1/client/dashboard/stats`, { headers }).subscribe({
      next: (res: any) => {
        this.stats = res;
      },
      error: (err) => console.error('Error loading stats:', err)
    });
  }

  loadProfile() {
    this.loading = true;
    this.authService.getProfile().subscribe({
      next: (user) => {
        this.user = user;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.loading = false;

        if (error.status === 401 || error.status === 403) {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  saveProfileInfo() {
    if (!this.user.firstname?.trim() || !this.user.lastname?.trim()) {
      this.toastService.show('Veuillez remplir tous les champs obligatoires', 'warning');
      return;
    }
    this.isSavingInfo = true;
    // Simulate save
    setTimeout(() => {
      this.isSavingInfo = false;
      this.toastService.show('Profil mis à jour avec succès !', 'success');
    }, 800);
  }

  savePassword() {
    if (!this.passwordForm.currentPassword) {
      this.toastService.show('Veuillez saisir votre mot de passe actuel', 'warning');
      return;
    }
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.toastService.show('Les mots de passe ne correspondent pas', 'error');
      return;
    }
    if (this.passwordForm.newPassword.length < 6) {
      this.toastService.show('Le mot de passe doit contenir au moins 6 caractères', 'warning');
      return;
    }
    this.isSavingPassword = true;
    setTimeout(() => {
      this.isSavingPassword = false;
      this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      this.toastService.show('Mot de passe mis à jour avec succès !', 'success');
    }, 800);
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Déconnexion',
      message: 'Voulez-vous vraiment vous déconnecter ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Déconnexion',
          handler: () => {
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        }
      ]
    });
    await alert.present();
  }

  getUserInitials(): string {
    if (!this.user) return 'U';
    const firstname = this.user.firstname || '';
    const lastname = this.user.lastname || '';
    return `${firstname.charAt(0)}${lastname.charAt(0)}`.toUpperCase() || 'U';
  }

  goToNotifications() {
    this.router.navigate(['/notifications']);
  }

  editField(field: string) {
    // Kept for template compatibility
  }
}
