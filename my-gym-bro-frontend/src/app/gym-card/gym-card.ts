import {Component, input} from '@angular/core';
import {GymInfo} from '../interfaces/gym-info';

@Component({
    selector: 'gym-card',
    template: `
    <section class="card">
        <img class="gym-img" src="{{ gymInfo().IMAGE }}"/>
        <h2 class="gym-name">{{ gymInfo().NAME }}</h2>
    </section>
    `,
    styleUrls: ['./gym-card.css'],
})
export class GymCard{
    gymInfo = input.required<GymInfo>();
}