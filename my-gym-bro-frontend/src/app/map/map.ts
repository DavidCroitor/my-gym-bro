import { Component, inject, ApplicationRef } from '@angular/core';
import * as L from 'leaflet';
import { GymInfo } from '../interfaces/gym-info';
import { GeocodingService } from '../services/geocoding-service';
import { GymPopup } from '../gym-popup/gym-popup';
import { GymService } from '../services/gym-service';
import { Gym } from '../interfaces/gym';

@Component({
  selector: 'app-map',
  imports: [],
  template: `
  <section>
    <div id="map"></div>
    
    @if (modalPhoto) {
      <div class="photo-modal" (click)="closePhotoModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <img [src]="modalPhoto" alt="Full size photo" class="modal-image">
          <button class="close-modal" (click)="closePhotoModal()">×</button>
        </div>
      </div>
    }
  </section>
  `,
  styleUrls: ['map.css']
})
export class Map {
  geocodingService = inject(GeocodingService);
  appRef = inject(ApplicationRef);
  gymService = inject(GymService);
  
  map!: L.Map;
  mapBounds = L.latLngBounds(L.latLng(43.5, 20.0), L.latLng(48.5, 30.0));
  modalPhoto: string | null = null;

  ngAfterViewInit() {
  this.initMap();

  this.gymService.getGyms().subscribe({
    next: gymsFromDB => {
      this.insertListOfGyms(gymsFromDB);
    },
    error: err => {
      console.error("Error loading gyms:", err);
    }
  });
}

  initMap() {
    const baseMapURL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    this.map = L.map('map', {maxBounds: this.mapBounds, maxBoundsViscosity: 1.0});
     
    this.map.setView(L.latLng(45.9432, 24.9668), 6);
    
    L.tileLayer(baseMapURL).addTo(this.map);
    this.map.setMinZoom(6);
        
    setTimeout(() => {
      this.flyToCluj();
    }, 1000); 
  }
  
  flyToCluj() {
    const clujCenter = L.latLng(46.7650, 23.5990);
    this.map.flyTo(clujCenter, 14, {
      duration: 3.0,
      easeLinearity: 0.25 
    });
  }

  
  async insertListOfGyms(gyms: Gym[]){
    const promises: Promise<void>[] = [];

    for(const gym of gyms){
      for(const addressIndex in gym.ADDRESSES){
        promises.push(this.addGymMarker(gym, parseInt(addressIndex)));
        await this.geocodingService.delay();
      }
    }

    Promise.all(promises).then(() => {
      console.log("All gym markers added.");
    }).catch(error => {
      console.error("Error adding gym markers:", error);
    });
  }

  async addGymMarker(gymInfo: Gym, addressIndex: number = 0){
    try{
      const gymAdressCluj = `${gymInfo.ADDRESSES[addressIndex].STREET} ${gymInfo.ADDRESSES[addressIndex].NUMBER}, Cluj-Napoca, Romania`;
      const coords = await this.geocodingService.getCoordinates(gymAdressCluj);

      if(!coords){
        console.error(`Could not get coordinates for address: ${gymInfo.ADDRESSES[addressIndex]}`);
        return;
      }
      const position = L.latLng(coords.lat, coords.lon);

      if(!this.mapBounds.contains(position)){
        console.warn(`Gym address is out of map bounds: ${gymInfo.ADDRESSES[addressIndex]}, coords: ${coords.lat}, ${coords.lon}`);
      }

      new L.Marker(position, {icon: this.createIcon(gymInfo.IMAGE)})
        .bindPopup(this.createPopup(gymInfo, addressIndex))
        .addTo(this.map);

    } catch(error){
      console.error("Error adding gym marker:", error);
    }
  }
  
  createIcon(logoUrl: string = '/assets/logo-my-gym-bro.png'){
    return new L.Icon({
      iconUrl: logoUrl,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    })
  }

  createPopup(gymInfo: Gym, addressIndex: number = 0): L.Popup {
    const container = document.createElement('div');

    const componentReference = this.appRef.bootstrap(GymPopup, container);
    componentReference.setInput('gym', gymInfo);
    componentReference.setInput('addressIndex', addressIndex);
    
    // Asculta event-ul de modal photo
    componentReference.instance.photoModalRequested.subscribe((photo: string) => {
      this.onPhotoModalRequested(photo);
    });

    const popup = new L.Popup({closeButton: false}).setContent(container);
    popup.on('remove', () => {
      try {
        const inst: any = componentReference.instance;
        if (inst && typeof inst.reset === 'function') {
          inst.reset();
        }
      } catch (err) { }
    });

    return popup;
  }
  
  onPhotoModalRequested(photo: string) {
    this.modalPhoto = photo;
  }

  closePhotoModal() {
    this.modalPhoto = null;
  }
}