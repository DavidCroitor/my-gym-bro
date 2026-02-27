import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Gym } from '../interfaces/gym';
import { Address } from '../interfaces/address';
import { catchError, map, Observable, of } from 'rxjs';
import { GymInfo } from '../interfaces/gym-info';




@Injectable({
  providedIn: 'root',
})
export class GymService {
  url='http://localhost:4001/gym'
  private http = inject(HttpClient);
  submitAddGymRequest(data: any){
    return this.http.post<any>(`${this.url}`,JSON.stringify(data));
  }

  /*gym-photos.service*/
  saveGymPhotos(gymId: number, photoList: string[]) {
      return this.http.patch<any>(`${this.url}/${gymId}`,JSON.stringify({ photos:photoList,id:gymId }));
    }
  getGymPhotos(gymId: number): Observable<string[]> {


    return this.http.get<any[]>(`${this.url}`).pipe(
      map(gyms => {
        const gym = gyms.find(g => g.id === gymId);
        return gym && gym.photos
          ? gym.photos.map((p: any) => this.getPhotoUrl(p))
          : [];
      }),
      catchError(err => {
        console.error("Error getting gym photos:", err);
        return of([]); 
      })
    );
  }  
  getPhotoUrl(photo: any): string {
    
    if (typeof photo === 'string') {
      if (photo.startsWith('data:image') || photo.startsWith('http')) {
        return photo;
      }
      return `http://localhost:4001/gym-photos/${photo}`;
    }
    
    
    if (photo.image) {
      if (photo.image.startsWith('data:image') || photo.image.startsWith('http')) {
        return photo.image;
      }
      return `http://localhost:4001/gym-photos/${photo.image}`;
    }    
    if (photo.path) {
      if (photo.path.startsWith('data:image') || photo.path.startsWith('http')) {
        return photo.path;
      }
      return `http://localhost:4001/gym-photos/${photo.path}`;
    }
    
    return '';
  }
  /*gym-photos.service*/

  /*my-gym.service*/
  modifyGym(updateInfo: any) {
    return this.http.patch<any>(`${this.url}/${updateInfo.id}`, JSON.stringify(updateInfo));
  }
  getMyGyms() {
    return this.http.get<any>(`${this.url}/mine`);
  }
  updateGym(gymId:number, data: any){
    return this.http.patch<any>(`${this.url}/${gymId}`,JSON.stringify(data));
  }
  /*my-gym.service*/

  getGyms(): Observable<Gym[]> {
    return this.http.get<any[]>(`${this.url}`).pipe(
      map(response => {
        return response.map(g => ({
          ID: g.id,
          NAME: g.name,
          WEBSITE: g.website,
          IMAGE: g.image,
          ADDRESSES: g.addresses.map((a: { id: any; street: any; number: any; }) => ({
            ID: a.id,
            STREET: a.street,
            NUMBER: a.number
          })),
          photos: [], 
          MEMBERSHIP_DETAILS: g.membershipDetails
        }));
      }),
      catchError(err => {
        console.error('Error fetching gyms', err);
        return of([]); 
      })
    );
  }

  getTopFiveGyms(): Observable<GymInfo[]> {
    return this.http.get<any>(`${this.url}/top-five`).pipe(
      map(response => {
        return response.gyms.map((g: any) => ({
          ID: g.id,
          NAME: g.name,
          IMAGE: g.image,
          WEBSITE: g.website,
          ADRESS: g.addresses && g.addresses.length > 0 
            ? `${g.addresses[0].street} ${g.addresses[0].number}` 
            : 'No address available',
          REVIEW_COUNT: g.reviewCount
        }));
      }),
      catchError(err => {
        console.error('Error fetching top five gyms:', err);
        // In caz de eroare, returneaza datele mock existente
        return of([
          {
            ID: 1,
            NAME: 'Loading...',
            IMAGE: '/assets/sala.png',
            ADRESS: 'Loading...'
          }
        ]);
      })
    );
  }

}