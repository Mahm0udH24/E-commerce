import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CardComponent } from "../../shared/components/card/card.component";
import { ProductsService } from '../../core/services/products/products.service';
import { Product } from '../../core/models/product.interface';
import { NgxPaginationModule } from 'ngx-pagination';
import { SearchPipe } from '../../shared/components/pipes/search-pipe';
import { FormsModule, NgModel, ReactiveFormsModule, FormControl } from '@angular/forms';
import {  NgxSpinnerService } from 'ngx-spinner';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-products',
  imports: [CardComponent , NgxPaginationModule , SearchPipe , FormsModule, ReactiveFormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent {
  private readonly productsService = inject(ProductsService);
  private readonly ngxSpinnerService = inject(NgxSpinnerService);
  private readonly activatedRoute = inject(ActivatedRoute);

  productlist:Product[]=[];

  searchTerm:string=''
  searchControl = new FormControl('');

pageSize!:number
p!:number
total!:number

  ngOnInit(): void {

    const initialKeyword = this.activatedRoute.snapshot.queryParamMap.get('keyword') ?? '';
    if (initialKeyword) {
      this.searchControl.setValue(initialKeyword, { emitEvent: false });
      this.searchTerm = initialKeyword;
    }

    this.getAllProductsData();

    this.searchControl.valueChanges
      .pipe(startWith(''), debounceTime(250), distinctUntilChanged())
      .subscribe(value => {
        this.searchTerm = value ?? '';
        this.p = 1; // reset to first page on search
        this.getAllProductsData(1); // trigger server-side search
      });
  }

  getAllProductsData(pageNumber: number =1): void{

 this.ngxSpinnerService.show()


    this.productsService.getAllProuducts(pageNumber, this.searchTerm).subscribe({

  next:(res)=>{

    this.productlist=res.data ;
    this.pageSize = res.metadata.limit ;
    this.p = res.metadata.currentPage ;
    this.total = res.results ;


 this.ngxSpinnerService.hide()

  },
  error:(err)=>{

    console.error('Error fetching products:', err);
     this.ngxSpinnerService.hide()


  }




    })


  }




}
