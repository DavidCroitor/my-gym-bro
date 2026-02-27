import { Component, input } from "@angular/core";
import { FeatureDetails } from "../interfaces/feature-details";

@Component({
    selector: 'feature-card',
    template: `
        <section class="card">
            <img class="feature-icon" src="{{ featureDetails().IMAGE }}"/>
            <h1 class="feature-title">{{ featureDetails().TITLE }}</h1>
            <p class="feature-description">{{ featureDetails().DESCRIPTION }}</p>
        </section>
    `,
    styleUrls: ['./feature-card.css']
})
export class FeatureCard{
    featureDetails = input.required<FeatureDetails>();
}