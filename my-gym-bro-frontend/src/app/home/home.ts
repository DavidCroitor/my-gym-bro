import {Component, inject, OnInit} from '@angular/core';
import {GymCard} from '../gym-card/gym-card';
import {ExampleInfo} from '../example';
import {ExampleService} from '../example.service';
import {GymInfo} from '../interfaces/gym-info';
import {GymCarousel} from '../gym-carousel/gym-carousel';
import { FeatureDetails } from '../interfaces/feature-details';
import { FeatureCard } from '../feature-card/feature-card';
import { GymService } from '../services/gym-service';

@Component({
  selector: 'app-home',
  imports: [GymCarousel, FeatureCard],
  template: `
    <section>
      <h1>Find the gym <br/>that suits your needs</h1>
      
      @if (isLoading) {
        <div class="loading-carousel">
          <p>Loading top gyms...</p>
        </div>
      } @else {
        <gym-carousel class="carousel" [gymList]="topGyms"/>
      }
      
      <div class='feature-container'>
        @for(feature of featureList; track $index){
          <feature-card [featureDetails]="feature"/>
        }
      </div>
    </section>
  `,
  styleUrls: ['./home.css'],
})
export class Home implements OnInit {
  gymService = inject(GymService);
  topGyms: GymInfo[] = [];
  isLoading = true;

  // Date fallback in caz ca nu avem sali cu review-uri
  fallbackGyms: GymInfo[] = [
    {
      ID: 1,
      NAME: 'No gyms yet',
      IMAGE: '/assets/sala.png',
      ADRESS: 'Add some reviews to see top gyms here'
    }
  ];

  featureList: FeatureDetails[] = [
    {
      IMAGE: '/assets/map.png',
      TITLE: 'Find gyms near you',
      DESCRIPTION: 'Quickly locate gyms in your area with our interactive map.'
    },
    {
      IMAGE: '/assets/dumbbell.png',
      TITLE: 'Compare facilities',
      DESCRIPTION: 'See which gyms offer the facilities that suit you best.'
    },
    {
      IMAGE: '/assets/star.png',
      TITLE: 'Read real reviews',
      DESCRIPTION: 'Get insights from other members of our community.'
    }
  ];

  ngOnInit() {
    this.loadTopGyms();
  }

  loadTopGyms() {
    this.gymService.getTopFiveGyms().subscribe({
      next: (gyms) => {
        // Daca avem sali, le afisam, daca nu, afisăm fallback
        this.topGyms = gyms.length > 0 ? gyms : this.fallbackGyms;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading top gyms:', err);
        this.topGyms = this.fallbackGyms;
        this.isLoading = false;
      }
    });
  }
}