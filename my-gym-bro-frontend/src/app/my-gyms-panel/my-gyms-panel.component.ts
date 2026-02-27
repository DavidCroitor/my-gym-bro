import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { MyGymsCardInfo } from '../interfaces/mygyms-card-info';
import { GymService } from '../services/gym-service';
import { PhotoGridComponent } from '../photo-grid/photo-grid.component';

@Component({
  selector: 'app-my-gyms-panel',
  standalone: true,
  imports: [CommonModule, NgClass, PhotoGridComponent],
  template: `
    <div class="panel" *ngIf="gym">
      <h2 class="gym-title">{{ gym.name }}</h2>
      
      <div class="tabs-container">
        <button 
          class="tab" 
          [ngClass]="{'tab-active': selectedTab === 'subscriptions'}"
          (click)="onTabClick('subscriptions')">
          Subscriptions
        </button>
        <button 
          class="tab" 
          [ngClass]="{'tab-active': selectedTab === 'photos'}"
          (click)="onTabClick('photos')">
          Gym Photos
        </button>
      </div>

      <div class="tab-content">
        @if (selectedTab === 'subscriptions') {
          <div class="subscriptions-content">
            <p class="empty-state">
              <span class="empty-title">No subscriptions available</span><br>
              Subscription information will appear here
            </p>
          </div>
        }
        
        @if (selectedTab === 'photos') {
          <div class="photos-content">
            @if (photos.length === 0 && !hasUnsavedPhotos) {
              <p class="empty-state">
                <span class="empty-title">No photos yet</span><br>
                Click below to add gym photos
              </p>
            }
            
           <app-photo-grid 
            [photos]="photos"
            [newPhotos]="newPhotos"
            (photoClick)="openPhotoModal($event)">
           </app-photo-grid>
            
            <input type="file" #fileInput accept="image/*" (change)="onFileSelected($event)" hidden>
            
            <button class="uniformized-button" (click)="fileInput.click()">+ Add Photo</button>
            <button 
              class="uniformized-button" 
              [disabled]="!hasUnsavedPhotos || isSaving"
              (click)="savePhotos()">
              {{ isSaving ? 'Saving...' : 'Save Photos' }}
            </button>
            
            @if (saveMessage) {
              <div class="save-message" [ngClass]="{'success': saveSuccess, 'error': !saveSuccess}">
                {{ saveMessage }}
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styleUrls: ['./my-gyms-panel.css']
})
export class MyGymsPanelComponent {
  @Input() gym: MyGymsCardInfo | null = null;
  @Output() photoModalRequested = new EventEmitter<string>();
  
  gymService = inject(GymService);
  
  selectedTab: 'subscriptions' | 'photos' = 'subscriptions';
  photos: string[] = [];
  savedPhotos: string[] = [];
  newPhotos: string[] = [];
  hasUnsavedPhotos = false;
  isSaving = false;
  saveMessage = '';
  saveSuccess = false;

  ngOnChanges() {
    
    if (this.gym) {
      this.photos = [];
      this.savedPhotos = [];
      this.newPhotos = [];
      this.hasUnsavedPhotos = false;
      this.saveMessage = '';
      this.loadExistingPhotos();
    }
  }

  async loadExistingPhotos() {
    if (!this.gym) return;
    
    try {
       this.gymService.getGymPhotos(this.gym.id).subscribe((photos) => {
      
        
        this.photos = photos;
    
       });
    } catch (err) {
      console.error('Error loading gym photos:', err);
    }
  }

  onTabClick(tab: 'subscriptions' | 'photos') { 
    this.selectedTab = tab;
    if (tab === 'photos' && this.gym) {
      
      this.loadExistingPhotos();
    }
  }
  
  trackByIndex = (index: number) => index;

  isNewPhoto(photo: string): boolean {
    return this.newPhotos.includes(photo);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];

      if (!file.type.startsWith('image/')) {
        alert("Only image files are allowed!");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64Image = reader.result as string;
        this.photos.push(base64Image);
        this.newPhotos.push(base64Image);
        this.hasUnsavedPhotos = true;
        this.saveMessage = '';
      };
      reader.readAsDataURL(file);
      
     
      input.value = '';
    }
  }

  async savePhotos() {
    if (!this.gym || !this.hasUnsavedPhotos) return;
    
    this.isSaving = true;
    this.saveMessage = '';
    
    try {
 
       this.gymService.saveGymPhotos(
        this.gym.id, 
        this.newPhotos
      ).subscribe((response) => {;
      
      if (response && response.savedPhotos) {
       
        this.savedPhotos = [...this.savedPhotos, ...this.newPhotos];
        this.newPhotos = [];
        this.hasUnsavedPhotos = false;
        
        this.saveMessage = `${response.count} photo(s) saved successfully!`;
        this.saveSuccess = true;
        
        
        setTimeout(() => {
          this.saveMessage = '';
        }, 3000);
      }
    });
    } catch (err) {
      console.error('Error saving photos:', err);
      this.saveMessage = 'Error saving photos. Please try again.';
      this.saveSuccess = false;
    } finally {
      this.isSaving = false;
    }
  }

  openPhotoModal(photo: string) {
    this.photoModalRequested.emit(photo);
  }
}