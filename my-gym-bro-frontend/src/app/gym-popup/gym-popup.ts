import { Component, computed, input, ViewChild, ViewContainerRef, ViewEncapsulation, inject, output, OnDestroy, OnInit, EventEmitter, SecurityContext } from "@angular/core";
import { NgClass } from "@angular/common";
import { Gym } from "../interfaces/gym";
import { DomSanitizer } from "@angular/platform-browser";
import { Address } from "../interfaces/address";
import { GymService } from "../services/gym-service";
import { PhotoGridComponent } from '../photo-grid/photo-grid.component';
import { PostReviewComponent } from "../post-review/post-review";
import { AuthenticationService } from "../services/authentication.service";
import { ReviewCard } from "../review-card/review-card";
import { ReviewList } from "../review-list/review-list";

@Component({
    selector: 'app-gym-popup',
    template:`
        <div class ="gym-popup">
            <div class="img-container">
                <img class="gym-img" src="{{ gym()?.IMAGE }}"/>
            </div>
            <div class="tabs-container">
                <button class="tab" [ngClass]="{'active': selectedTab === 'Info'}" (click)="onTabClick('Info')">Info</button>
                <button class="tab" [ngClass]="{'active': selectedTab === 'Photos'}" (click)="onTabClick('Photos')">Photos</button>
                <button class="tab" [ngClass]="{'active': selectedTab === 'Reviews'}" (click)="onTabClick('Reviews')">Reviews</button>
            </div>
            @if(selectedTab === 'Info'){
                <div class="info-tab">
                    <h3>{{ gym()?.NAME }}</h3>
                    <h4 class='address-text'>{{ addressString() }}</h4>
                    <a class="gym-website" href="{{gym()?.WEBSITE}}" target="_blank">{{gym()?.WEBSITE}}</a>
                    <div class="membership-section">
                        <h3>Memberships</h3>
                        <div [innerHTML]="membershipDetails()" class="memberships-text-area"></div>
                    </div>
                </div>
            }
            
            @if(selectedTab === 'Photos'){
                <div class="photos-tab">
                    @if (isLoadingPhotos) {
                        <p class="empty-photos">Loading photos...</p>
                    } @else if (photos.length === 0) {
                        <p class="empty-photos">No photos available for this gym</p>
                    } @else {
                        <app-photo-grid 
                            [photos]="photos"
                            (photoClick)="openPhotoModal($event)">
                        </app-photo-grid>
                    }
                </div>
            }
            
            @if(selectedTab === 'Reviews'){
                <div class="review-tab">
                    
                    <div class="review-list">
                        <review-list #reviewList
                        [addressId]=selectedAddressId() 
                        (photoModalRequested)="openPhotoModal($event)"/>
                    </div>

                    @if(authenticationService.isOfRoleUser()){
                        <div class="post-review">
                            <app-post-review 
                            [addressId]=selectedAddressId()
                            (submitted)="onReviewSubmitted()"
                            />
                        </div>
                    }
                </div>
            }
        </div>
    `,
    styleUrls: [`./gym-popup.css`],
    imports: [NgClass, PostReviewComponent, PhotoGridComponent, ReviewList]
})

export class GymPopup implements OnInit {
    @ViewChild('reviewList') reviewList?: ReviewList;
    gym = input<Gym>();
    sanitizer = inject(DomSanitizer)
    addressIndex = input<number>();

    gymService = inject(GymService);
    photoModalRequested = output<string>();
    
    photos: string[] = [];
    isLoadingPhotos = false;

    selectedTab = 'Info'

    addressString = computed(() => {
        const g = this.gym();
        const index = this.addressIndex();
        if(index !== undefined){
            const address = g?.ADDRESSES[index];
            return `${address?.STREET} ${address?.NUMBER}`;
        }
        return '';
    });

    authenticationService = inject(AuthenticationService);

    selectedAddressId = computed(() => {
        const g = this.gym();
        const index = this.addressIndex();
        if(index !== undefined){
            const address = g?.ADDRESSES[index];
            return address?.ID;
        }
        return undefined;
    })
    ngOnInit(): void {
        this.selectedTab = 'Info';   
    }
    async onTabClick(tab: string){
        this.selectedTab = tab;
        
        if (tab === 'Photos' && this.photos.length === 0) {
            await this.loadGymPhotos();
        }
    }
     
    async loadGymPhotos() {
        const currentGym = this.gym();
        if (currentGym?.ID) {
            this.isLoadingPhotos = true;
            try {
                
                 this.gymService.getGymPhotos(currentGym.ID).subscribe((response) => {;
                
                
                if (response && Array.isArray(response)) {
                    this.photos = response;
                } else {
                    this.photos = [];
                }
            });
            } catch (err) {
                console.error('Error loading gym photos:', err);
                this.photos = [];
            } finally {
                this.isLoadingPhotos = false;
            }
        }
    }

    
    @ViewChild('container', { read: ViewContainerRef}) container!: ViewContainerRef;

    membershipDetails = computed(()=>{
        const details = this.gym()?.MEMBERSHIP_DETAILS;
        if (details) {
            return this.sanitizer.bypassSecurityTrustHtml(details);
        }
        return '';
    });

    openPhotoModal(photo: string) {
        this.photoModalRequested.emit(photo);
    }

    async onReviewSubmitted(): Promise<void> {
        this.selectedTab = 'Reviews';
        try {
            await this.reviewList?.reload();
        } catch (err) {
            console.warn('Failed to reload reviews after submit', err);
            
        }
        const reviewTab = document.querySelector('.review-tab') as HTMLElement;
        reviewTab?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    reset(): void {
        this.selectedTab = 'Info';
        this.photos = [];
        this.isLoadingPhotos = false;
        try {
            this.reviewList?.reset();
        } catch (err) {
            console.warn('Failed to reset reviewList', err);
        }
    }
 }
