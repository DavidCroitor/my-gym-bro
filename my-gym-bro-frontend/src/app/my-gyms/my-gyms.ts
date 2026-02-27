import { Component, inject, OnInit,Input,Output,EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyGymsCard } from '../my-gyms-card/my-gyms-card';
import { MyGymsCardInfo } from '../interfaces/mygyms-card-info';
import { TextEditor } from '../text-editor/text-editor';
import { NgClass } from '@angular/common';
import { GymService as MyGymService } from '../services/gym-service';
import { GymEditor } from '../gym-editor/gym-editor';
import { MyGymsPanelComponent } from '../my-gyms-panel/my-gyms-panel.component';
import { PhotoGridComponent } from '../photo-grid/photo-grid.component';
import { GymService } from '../services/gym-service';

@Component({
  selector: 'app-my-gyms',
  imports: [MyGymsCard, TextEditor, NgClass, GymEditor, CommonModule, PhotoGridComponent],
  standalone: true,
  providers: [MyGymService, GymService],
  template: `
    <section class="background">
        
        <div class="gyms-list">
            @for(gym of gyms; track $index){
                <my-gyms-card [gymCardInfo] = "gym" (cardClick)="onCardClick($event)"/>
            }
        </div>

        @if(this.isFrameActive){
          <div class ="gym-frame">
            
              <h1>{{this.currentGym?.name}}</h1>

              <div class="tabs-container">
                  <button class="tab" [ngClass]="{'active': selectedTab === 'Memberships'}" (click)="onTabClick('Memberships')">Memberships</button>
                  <button class ="tab" [ngClass]="{'active': selectedTab === 'Gym Photos'}" (click)="onTabClick('Gym Photos')">Gym Photos</button>
                  <button class ="tab" [ngClass]="{'active': selectedTab === 'Edit gym'}" (click)="onTabClick('Edit gym')">Edit gym</button>
              </div>

              @if(selectedTab === 'Memberships'){
                  <div class="text-editor">
                      <div class="info-text"><br>Add or modify details about your gym memberships</div><br>
                      <text-editor
                          detailsHTML={{this.currentGym?.membershipDetails}}
                          (savedButtonClicked)="onSaveButtonClick($event)"/>
                  </div>
              }
              @if (selectedTab === 'Gym Photos') {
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
              [disabled]="!hasUnsavedPhotos || isSaving || newPhotos.length === 0"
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
      
    
              @if(selectedTab === 'Edit gym'){
                @if (currentGym) {
                  <div class="gym-editor" >
                    <gym-editor
                      [gym]="currentGym"
                      (close)="currentGym = null"
                      (save)="updateGym($event)">
                    </gym-editor>
                  </div>
                }
              }
              <label [hidden]="!messageVisible" class="success-message" >Changes saved succesfully!</label>
        
          </div>
         
        }
        
    </section>
    
    @if (modalPhoto) {
      <div class="photo-modal" (click)="closePhotoModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <img [src]="modalPhoto" alt="Full size photo" class="modal-image">
          <button class="close-modal" (click)="closePhotoModal()">×</button>
        </div>
      </div>
    }
  `,
  styleUrls: ['./my-gyms.css']
})
export class MyGyms implements OnInit {
  messageVisible = false;
  gymService = inject(GymService)
  gyms: MyGymsCardInfo[] = []
  selectedTab = 'Memberships'
  isFrameActive: boolean = false
  currentGym: MyGymsCardInfo | null = null;
  modalPhoto: string | null = null;
  //photos tab

  @Output() photoModalRequested = new EventEmitter<string>();
  
 
  photos: string[] = [];
  savedPhotos: string[] = [];
  newPhotos: string[] = [];
  hasUnsavedPhotos = false;
  isSaving = false;
  saveMessage = '';
  saveSuccess = false;


  async loadExistingPhotos() {
    if (!this.currentGym) return;
    
    try {
      
      const response =  this.gymService.getGymPhotos(this.currentGym.id).subscribe(
         (photos) => {
          this.photos = photos;
        }
      );
      
      // Reset unsaved state when loading photos
      this.newPhotos = [];
      this.hasUnsavedPhotos = false;
      this.saveMessage = '';

      
    } catch (err) {
      console.error('Error loading gym photos:', err);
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
        this.hasUnsavedPhotos = this.newPhotos.length > 0;
        this.saveMessage = '';
      };
      reader.readAsDataURL(file);
      
      // Clear the input for next selection
      input.value = '';
    }
  }

  async savePhotos() {
    // Extra check to ensure we have new photos to save
    if (!this.currentGym || !this.hasUnsavedPhotos || this.newPhotos.length === 0) {
      return;
    }
    
    this.isSaving = true;
    this.saveMessage = '';
    
    try {
 
       this.gymService.saveGymPhotos(
        this.currentGym.id, 
        this.newPhotos
        
      ).subscribe((response) => {
      this.messageVisible = true;

    
    setTimeout(() => {
      this.messageVisible = false;
    }, 5000);
      if (response && response.savedPhotos) {
        this.savedPhotos = [...this.savedPhotos, ...this.newPhotos];
        this.newPhotos = [];
        this.hasUnsavedPhotos = false;

        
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
    this.modalPhoto = photo; 
  }

  onTabClick(tab: string) {
    this.selectedTab = tab;
    
    if (tab === 'Gym Photos' && this.currentGym) {
      // Reset photo state when switching to photos tab
      this.resetPhotoState();
      this.loadExistingPhotos();
    }
  }

   ngOnInit(): any {
     this.gymService.getMyGyms().subscribe(({gyms})=>{
      this.gyms = gyms;
    })
  }

  updateGym(updated: MyGymsCardInfo) {
    
    this.gymService.modifyGym(updated)
    .subscribe({
      next: (response) => {
        
      }});
    this.messageVisible = true;
    setTimeout(() => {
      this.messageVisible = false;
    }, 5000);
    this.currentGym = null;
     
  }

  async onSaveButtonClick(HTML: any) {
    if (this.currentGym) {
      this.currentGym.membershipDetails = HTML;
       this.gymService.updateGym(this.currentGym.id, { membershipDetails: this.currentGym.membershipDetails }).subscribe({
        next: (response) => {
          
        }});
      this.messageVisible = true;
    setTimeout(() => {
      this.messageVisible = false;
    }, 5000);
    }
  }

  private resetPhotoState() {
    this.photos = [];
    this.newPhotos = [];
    this.savedPhotos = [];
    this.hasUnsavedPhotos = false;
    this.saveMessage = '';
    this.isSaving = false;
  }

  async onCardClick(gym: MyGymsCardInfo) {
    this.isFrameActive = true;
    this.currentGym = this.gyms.find((g) => g.id == gym.id) ?? null;

    if (this.currentGym) {
      // Reset photo state when switching gyms
      this.resetPhotoState();
      
      // Only load photos if we're on the photos tab
      if (this.selectedTab === 'Gym Photos') {
        await this.loadExistingPhotos();
      }
    }
  }
  
  onGymSelected(gym: MyGymsCardInfo) {
    this.currentGym = gym;
  }

  onPhotoModalRequested(photo: string) {
    this.modalPhoto = photo;
  }

  closePhotoModal() {
    this.modalPhoto = null;
  }
}