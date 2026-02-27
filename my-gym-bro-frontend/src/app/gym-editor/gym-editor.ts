import { inject, Component, EventEmitter, Input, Output } from '@angular/core';
import {
    FormArray,
    FormControl,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { MyGymsCard } from '../my-gyms-card/my-gyms-card';
import { MyGymsCardInfo } from '../interfaces/mygyms-card-info';


@Component({
    selector: 'gym-editor',
    standalone: true,
    imports: [ReactiveFormsModule, FormsModule],
    template: `
    <section class="modify-gym-section">
      <form [formGroup]="modifyGymForm" >
        <div>
          <label for="name">Name</label>
          <input  id="name" type="text" formControlName="name"
          [class.is-invalid]="modifyGymForm.get('name')?.invalid && (modifyGymForm.get('name')?.dirty || modifyGymForm.get('name')?.touched)">
          @if(modifyGymForm.get('name')?.hasError('required') && modifyGymForm.get('name')?.touched) {
    <div class="error-message">Name is required</div>
  }
        </div>

        <div>
          <label for="website">Website</label>
          <input id="website" type="text" formControlName="website"
          [class.is-invalid]="modifyGymForm.get('website')?.invalid && (modifyGymForm.get('website')?.dirty || modifyGymForm.get('website')?.touched)">
        @if(modifyGymForm.get('website')?.hasError('required') && modifyGymForm.get('website')?.touched) {
    <div class="error-message">Website is required</div>
  }
          </div>

        <label for="logo">Change Logo</label>
        <input type="file" accept="image/*" class="file-input" (change)="onFileSelected($event)" #fileUpload>
        <div class="file-upload">
          {{ fileName || "No file uploaded yet." }}
          <button class="uniformized-button" type="button" (click)="fileUpload.click()">Attach</button>
        </div>
      
@if(modifyGymForm.get('logo')?.hasError('invalidType')) {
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
        <br>
    <button class="uniformized-button" type="button" (click)="removeAddress(i)">-</button>
  </div>
}
        </div>
        
            <button class="uniformized-button" id="modifyAdress" type="button" (click)="addAddress()">+</button>
        

        <br><br>
        <button class="uniformized-button" type="submit"  (click)="onSave()">Save Changes</button>
    
      </form>
    </section>
  `,
    styleUrls: ['./gym-editor.css']
})
export class GymEditor {
    router = inject(Router);
    fileName = '';
    logoBase64 = '';
    
    deletedAddressIds: number[] = [];
    selectedFile: File | null = null;
    @Input() gym!: MyGymsCardInfo;
    @Output() save = new EventEmitter<MyGymsCardInfo>();
    @Output() close = new EventEmitter<void>();
    modifyGymForm = new FormGroup({
        name: new FormControl('', Validators.required),
        website: new FormControl('', Validators.required),
        logo: new FormControl(''),
        addresses: new FormArray([
            new FormGroup({
                street: new FormControl('', Validators.required),
                number: new FormControl('', Validators.required)
            })
        ])
    });
    ngOnChanges() {
        if (this.gym) {

            this.modifyGymForm.patchValue({
                name: this.gym.name,
                website: this.gym.website,

            });


            this.addresses.clear();
            this.gym.addresses.forEach(addr => {
                this.addresses.push(
                    new FormGroup({
                        id: new FormControl(addr.id),
                        street: new FormControl(addr.street, Validators.required),
                        number: new FormControl(addr.number, Validators.required),
                    })
                );
            });
        }
    }

    get addresses() {
        return this.modifyGymForm.get('addresses') as FormArray;
    }

    addAddress() {
        this.addresses.push(
            new FormGroup({
                id: new FormControl(null),
                street: new FormControl('', Validators.required),
                number: new FormControl('', Validators.required)
            })
        );
    }

    removeAddress(index: number) {
        const addr = this.addresses.at(index).value;
        if (addr.id) {
            this.deletedAddressIds.push(addr.id);
        }
        this.addresses.removeAt(index);
    }
    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files?.length) {
            const file = input.files[0];

            if (!file.type.startsWith('image/')) {
                this.modifyGymForm.get('logo')?.setErrors({ invalidType: true });
                this.fileName = '';
                this.logoBase64 = '';
                return;
            }

            this.fileName = file.name;
            const reader = new FileReader();
            reader.onload = () => {
                this.logoBase64 = reader.result as string;
                this.modifyGymForm.get('logo')?.setValue(this.logoBase64);
                this.modifyGymForm.get('logo')?.updateValueAndValidity();
            };
            reader.readAsDataURL(file);
        } else {
            this.modifyGymForm.get('logo')?.setErrors({ required: true });
        }
    }
    onSave() {
        if (this.modifyGymForm.valid) {
            const updatedGym: any = {}
            updatedGym.id = this.gym.id;
            if (this.gym.name != this.modifyGymForm.value.name)
                updatedGym.name = this.modifyGymForm.value.name;
            if (this.gym.website != this.modifyGymForm.value.website)
                updatedGym.website = this.modifyGymForm.value.website;
            if (this.gym.image != this.modifyGymForm.value.logo && this.fileName != "")
                updatedGym.logo = this.modifyGymForm.value.logo;

            const formAddresses = this.modifyGymForm.value.addresses ?? [];
            
            updatedGym.addresses = formAddresses;
            this.save.emit(updatedGym);
        } else {
            this.modifyGymForm.markAllAsTouched();
        }
    }
}
