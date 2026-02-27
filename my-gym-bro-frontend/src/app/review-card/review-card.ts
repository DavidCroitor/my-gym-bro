import { Component, input, OnInit, output } from '@angular/core';
import { Review } from '../interfaces/review';
import {  StarRatingModule } from 'angular-star-rating';
import { PhotoGridComponent } from '../photo-grid/photo-grid.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'review-card',
  imports: [StarRatingModule,DatePipe, PhotoGridComponent],
  template: `
    <section class="card">
      <div class="top">
          <p class="email"> {{review().userEmail}}</p>
          <div class="rating">
            <star-rating [rating]="review().rating" size="medium" [readOnly]="true" labelPosition="top"/>
            </div>
            <p class="date"> {{review().createdAt | date:'medium'}}</p>
      </div>
      <div class="bottom">
        <p class="description"> {{review().description}}</p>
        @if(review().images.length!=0){ 
          <div class="images">
            <app-photo-grid 
                [photos]="review().images"
                (photoClick)="openPhotoModal($event)">
            </app-photo-grid>
          </div>
        }
      </div>
      </section>
  `,
  styleUrls: ['./review-card.css']
})
export class ReviewCard {
  review = input.required<Review>();
  photoModalRequested = output<string>();
  formatedDate: string | undefined


  openPhotoModal(photo: string) {
        this.photoModalRequested.emit(photo);
    }
}
