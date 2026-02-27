import { Component, inject, input, OnDestroy, OnInit, output } from '@angular/core';
import { ReviewService } from '../services/review-service';
import { Review } from '../interfaces/review';
import { ReviewCard } from '../review-card/review-card';

@Component({
  selector: 'review-list',
  imports: [ReviewCard],
  template: `
  @if(hasReviews){
    <ul class="review-list">
      @for(review of reviews; track review.id){
          <li><review-card [review]="review"(photoModalRequested)="onPhotoModalRequested($event)"/></li> 
        }
      @if(hasMoreReviews){
        <div class="more">
          <button type="button" (click)="loadMore($event)"> More reviews ({{this.noOfReviews - this.reviews.length}}) </button>
        </div>
      }  
    </ul>
  }@else{
    <div class="no-reviews">
      <p>No reviews yet</p>
    </div>  
  }
  `,
  styleUrls: ['./review-list.css']
})
export class ReviewList implements OnInit, OnDestroy {
  addressId = input.required<number | undefined>()
  reviewService = inject(ReviewService)
  reviews: Review[] = []
  noOfReviews = 0
  page: number | undefined = 1
  count: number | undefined = 5
  photoModalRequested = output<string>();

  async ngOnInit() {
    this.page = 1
    this.count = 5
    this.reviewService.getReviews({ addressId: this.addressId(), page: this.page, count: this.count })?.subscribe((response) => {
      this.reviews = response.reviews
      this.noOfReviews = response.count

    });
  }
  ngOnDestroy(): void {
    this.page = 1
  }

  reset(): void {
    this.page = 1;
    this.count = 5;
    this.reviews = [];
    this.noOfReviews = 0;
  }

  async reload() {
    this.page = 1
    this.count = 5
   this.reviewService.getReviews({ addressId: this.addressId(), page: this.page, count: this.count })?.subscribe((response) => {
      this.reviews = response.reviews
      this.noOfReviews = response.count

    });
  }

  onPhotoModalRequested(photo: string) {
    this.photoModalRequested.emit(photo);
  }

  get hasMoreReviews(): boolean {
    return this.noOfReviews > (this.page || 1) * (this.count || 5);
  }

  get hasReviews(): boolean {
    return this.noOfReviews != 0
  }

  async loadMore(event?: MouseEvent) {
    event?.stopPropagation();
    event?.preventDefault();

    this.page = this.page! + 1
    this.reviewService.getReviews({ addressId: this.addressId(), page: this.page, count: this.count })?.subscribe((response) => {
      this.reviews.push(...response.reviews)

    });
  }
    
  }

