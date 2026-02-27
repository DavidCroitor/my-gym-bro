import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class GeocodingService {
    private apiUrl = "https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=";

    private GEOCODING_DELAY = 1000;

    async delay(ms: number = this.GEOCODING_DELAY) {
        return new Promise( resolve => setTimeout(resolve, ms) );
    }

    async getCoordinates(address: string): Promise<{lat: number, lon: number} | null> {        

        const response = await fetch(this.apiUrl + encodeURIComponent(address));

        
        if (!response.ok) {
            throw new Error(`Geocoding request failed: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon)
            }
        }
        return null;
    }
}