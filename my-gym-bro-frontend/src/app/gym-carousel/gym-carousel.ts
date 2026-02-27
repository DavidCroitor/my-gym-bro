import { Component, ElementRef, input, ViewChild } from "@angular/core";
import { GymInfo } from "../interfaces/gym-info";
import { GymCard } from "../gym-card/gym-card";

@Component({
    selector: 'gym-carousel',
    imports: [GymCard],
    template: `
    <section class="background">
        <section class="carousel">
            <div class="slides" #slides>
                @for(gym of gymList(); track $index){
                    <gym-card [gymInfo] = "gym"/>
                }
            </div>

        </section>
    </section>
    `,
    styleUrls: ['./gym-carousel.css']
}) export class GymCarousel{
    gymList = input.required<GymInfo[]>();
    @ViewChild('slides') slides !: ElementRef;
    currentSlide: number = 0;
    scrollInterval: any;

    ngAfterViewInit() {
        this.autoScroll();
    }

    updateSlide(){
        this.slides.nativeElement.style.transform = `translateX( -${this.currentSlide * 500}px)`;
    }

    nextSlide(autoScrolled: boolean = false){
        const totalSlides = this.gymList().length;
        if(this.currentSlide === totalSlides-1){
            this.currentSlide = 0;
        }
        else{
            this.currentSlide++;
        }
        this.updateSlide();
        if(!autoScrolled){
            this.resetAutoScroll();
        }
    }

    prevSlide(){
        const totalSlides = this.gymList().length;
        if(this.currentSlide < 0){
            this.currentSlide = totalSlides - 1;
        }
        else{
            this.currentSlide--;
        }
        this.updateSlide();
    }

    autoScroll(){
        this.scrollInterval = setInterval(() => {
            this.nextSlide(true);
        }, 3000);
    }

    resetAutoScroll(){
        clearInterval(this.scrollInterval);
        this.autoScroll();
    }
}