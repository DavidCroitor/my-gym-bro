import { Component, inject } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { GymService } from '../services/gym-service';

import { Router } from '@angular/router';

@Component({
  selector: 'app-authentication',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="add-gym-section">
      <form [formGroup]="addGymForm" (ngSubmit)="onAddSubmit()">
     
        <div>
          <label for="name">Name</label>
          <input id="name" type="text" formControlName="name"
          [class.is-invalid]="addGymForm.get('name')?.invalid && (addGymForm.get('name')?.dirty || addGymForm.get('name')?.touched)">
          @if(addGymForm.get('name')?.hasError('required') && addGymForm.get('name')?.touched) {
    <div class="error-message">Name is required</div>
  }
        </div>

        <div>
          <label for="website">Website</label>
          <input id="website" type="text" formControlName="website"
          [class.is-invalid]="addGymForm.get('website')?.invalid && (addGymForm.get('website')?.dirty || addGymForm.get('website')?.touched)">
        @if(addGymForm.get('website')?.hasError('required') && addGymForm.get('website')?.touched) {
    <div class="error-message">Website is required</div>
  }
          </div>

        <label for="logo">Choose a Logo</label>
        <input type="file" accept="image/*" class="file-input" (change)="onFileSelected($event)" #fileUpload>
        <div class="file-upload">
          {{ fileName || "No file uploaded yet." }}
          <button class="upload-btn" type="button" (click)="fileUpload.click()">Attach</button>
        </div>
        @if(addGymForm.get('logo')?.hasError('required') && addGymForm.get('logo')?.touched) {
  <div class="error-message">Logo is required</div>
}
@if(addGymForm.get('logo')?.hasError('invalidType')) {
  <div class="error-message">Only image files are allowed</div>
}
        <br>

        <div formArrayName="addresses">
          @for (address of addresses.controls; track address; let i = $index) {
  <div [formGroupName]="i">
        <p><strong>Address {{ i + 1 }}</strong></p>

        <label for="street-{{i}}">Street</label>
        <input id="street-{{i}}" type="text" formControlName="street"
          [class.is-invalid]="address.get('street')?.invalid && address.get('street')?.touched">

        @if(address.get('street')?.hasError('required') && address.get('street')?.touched) {
          <div class="error-message">Street is required</div>
        }

        <label for="number-{{i}}">Number</label>
        <input id="number-{{i}}" type="number" formControlName="number"
          [class.is-invalid]="address.get('number')?.invalid && address.get('number')?.touched">

        @if(address.get('number')?.hasError('required') && address.get('number')?.touched) {
          <div class="error-message">Number is required</div>
        }

    <button type="button" (click)="removeAddress(i)">-</button>
  </div>
}
        </div>
        
            <button id="addAdress" type="button" (click)="addAddress()">+</button>
        

        <br><br>
        <button type="submit">Add Gym(s)</button>
          
      </form>
    </section>
  `,
  styleUrls: ['./add_gym.css']
})
export class addGym {
  addGymService = inject(GymService);
  router = inject(Router);
  fileName = '';
  logoBase64 = '';
  selectedFile: File | null = null;
  addGymForm = new FormGroup({
    name: new FormControl('', Validators.required),
    website: new FormControl('', Validators.required),
    logo: new FormControl('', Validators.required),
    addresses: new FormArray([
      new FormGroup({
        street: new FormControl('', Validators.required),
        number: new FormControl('', Validators.required)
      })
    ])
  });

  get addresses() {
    return this.addGymForm.get('addresses') as FormArray;
  }

  addAddress() {
    this.addresses.push(
      new FormGroup({
        street: new FormControl('', Validators.required),
        number: new FormControl('', Validators.required)
      })
    );
  }

  removeAddress(index: number) {
    this.addresses.removeAt(index);
  }

  async onAddSubmit() {
    if (this.addGymForm.invalid || this.fileName === '') {
      this.addGymForm.markAllAsTouched();
      return;
    }

    const fileExtension = this.fileName.split('.')
    const extension = fileExtension[fileExtension.length - 1]

    const data = {
      name: this.addGymForm.value.name,
      website: this.addGymForm.value.website,

      addresses: this.addresses.value,
      logo: {
        content: this.logoBase64,
        fileExtension: extension
      }
    };

    this.addGymService.submitAddGymRequest(data).subscribe((data) => {

      if (!data.error) {
        this.router.navigate(['/my-gyms'])
      }
    });
  }




  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];

      if (!file.type.startsWith('image/')) {
        this.addGymForm.get('logo')?.setErrors({ invalidType: true });
        this.fileName = '';
        this.logoBase64 = '';
        return;
      }

      this.fileName = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        this.logoBase64 = reader.result as string;
        this.addGymForm.get('logo')?.setValue(this.logoBase64);
        this.addGymForm.get('logo')?.updateValueAndValidity();
      };
      reader.readAsDataURL(file);
    } else {
      this.addGymForm.get('logo')?.setErrors({ required: true });
    }
  }

}
