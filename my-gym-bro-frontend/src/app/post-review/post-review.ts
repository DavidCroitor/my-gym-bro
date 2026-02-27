import { Component, inject, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { StarRatingModule } from 'angular-star-rating';
import { ReviewService } from '../services/review-service';

@Component({
  selector: 'app-post-review',
  imports: [ReactiveFormsModule, StarRatingModule],
  template: `
    <section>
      <form [formGroup]="reviewForm">
        <textarea formControlName="textArea" placeholder="Describe your experience in this gym"></textarea>
        <star-rating
        [starType]="'svg'"
        [hoverEnabled]="true"
        [showHalfStars]="true"
        [rating]="reviewForm.get('rating')?.value"
        (ratingChange)="onRatingChange($event)"
        >      
        </star-rating>
        <input 
        type="file" 
        accept="image/*" 
        class="file-input" 
        (change)="onFilesSelected($event)" 
        formControlName="fileInput" 
        multiple
        #fileUpload>
        <button type="submit" (click) = "onAddSubmit()"
        
        [disabled]="reviewForm.invalid">Submit review!</button>
      </form>
    </section>
  `,
  styleUrls: ['post-review.css']
})
export class PostReviewComponent {
  addressId = input.required<number | undefined>();
  submitted = output<void>()
  reviewService = inject(ReviewService);

  reviewForm!: FormGroup;

  files : { name: string; base64: string}[] = [];

  ngOnInit(){
  this.reviewForm = new FormGroup(
    {
      textArea: new FormControl('', Validators.required),
      rating: new FormControl(0, Validators.min(1)),
      fileInput: new FormControl()
    }
  )
  }

  onRatingChange(event: any) {
    this.reviewForm.get('rating')?.setValue(event.rating);
  }

  async onAddSubmit(){
    this.reviewForm.markAllAsTouched();
    
    if(this.reviewForm.invalid){
      return;
    }

    const images = this.files.map(file => {
      const extension = file.name.split('.').pop();
      return {
        content: file.base64,
        fileExtension: extension
      }
    });


    const { textArea, rating } = this.reviewForm.value;
    const data = {
      description: textArea,
      rating: rating,
      images: images,
      addressId: this.addressId()
    };

    
    this.reviewService.submitAddReviewRequest(data).subscribe((response) => {
      this.submitted.emit();
    this.reviewForm.reset();
    this.files = [];
    });
    
  }

  
  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.files = [];

    if(!input.files?.length) {
      this.reviewForm.get('fileInput')?.setErrors(null);
      return;
    }

    const fileArray = Array.from(input.files);

    fileArray.forEach(file => {
      if(!file.type.startsWith('image/')) {
        this.reviewForm.get('fileInput')?.setErrors({ invalidType: true });
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.files.push({
          name: file.name,
          base64: reader.result as string
        });
        this.reviewForm.get('fileInput')?.setErrors(null);
      };
      reader.readAsDataURL(file);
    })
  }

}
