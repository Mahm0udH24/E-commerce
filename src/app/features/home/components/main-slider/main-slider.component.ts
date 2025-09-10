import { MainSliderService } from './../../../../core/services/slider/main-slider.service';
import { Component, OnInit } from '@angular/core';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o'
@Component({
  selector: 'app-main-slider',
  imports: [CarouselModule],
  templateUrl: './main-slider.component.html',
  styleUrl: './main-slider.component.css'
})
export class MainSliderComponent {

  sliderList:object[] =[]
  mainOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: true,
     margin: 10,
    autoplay: true,
    autoplayTimeout: 3000,

    autoplayHoverPause: true,
    navSpeed: 700,

    navText: ['', ''],
    items: 1,
    nav: false
  }

}
