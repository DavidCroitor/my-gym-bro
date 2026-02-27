import { Component, EventEmitter, input, Output } from '@angular/core';
import { MyGymsCardInfo } from '../interfaces/mygyms-card-info';

@Component({
  selector: 'my-gyms-card',
  standalone: true,
  template: `
    <section (click)="onCardClick()" class="card">
        <div class="gym-img">
          <img src="{{ gymCardInfo().image }}" alt="{{gymCardInfo().name}} logo"/>
        </div>
        <h2 class="gym-name">{{gymCardInfo().name}}</h2>
        <a class="gym-website" href="{{gymCardInfo().website}}"  target=_blank >{{gymCardInfo().website}}</a>
        <div class="gym-addresses">
          @for(gymAddress of gymCardInfo().addresses.slice(0, 4); track $index){
            <h3 class="gym-address">Str. {{gymAddress.street}} {{gymAddress.number}}</h3>
          }
          @if(gymCardInfo().addresses.length > 4) {
            <h3>...</h3>
          }
        </div>
    </section>
  `,
  styleUrls: ['./my-gyms-card.css']
})
export class MyGymsCard {
  @Output() cardClick = new EventEmitter<MyGymsCardInfo>();

  gymCardInfo = input.required<MyGymsCardInfo>();

  onCardClick() {
   this.cardClick.emit(this.gymCardInfo());
  }
}
