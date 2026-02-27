import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-photo-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="photos-grid">
      @for (photo of photos; track $index) {
        <div class="photo-container" (click)="onPhotoClick(photo)">
          <img [src]="photo" alt="Gym photo" class="photo-thumb">
        </div>
      }
    </div>
  `,
  styleUrls: ['./photo-grid.css']
})
export class PhotoGridComponent {
  @Input() photos: string[] = [];
  @Input() newPhotos: string[] = [];
  @Input() gridSize: string = '100px';
  @Input() gridGap: string = '10px';
  @Input() maxHeight: string = '300px';
  @Output() photoClick = new EventEmitter<string>();

  onPhotoClick(photo: string) {
    this.photoClick.emit(photo);
  }

  isNewPhoto(photo: string): boolean {
    return this.newPhotos.includes(photo);
  }
}