import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'search'
})
export class SearchPipe implements PipeTransform {

  transform(arr:any[] , key:string): any []{
    if (!Array.isArray(arr) || !key) { return arr || []; }
    const q = key.toLowerCase().trim();
    return arr.filter(item => {
      const title = (item?.title || '').toLowerCase();
      const description = (item?.description || '').toLowerCase();
      const brand = (item?.brand?.name || '').toLowerCase();
      const category = (item?.category?.name || '').toLowerCase();
      return (
        title.includes(q) ||
        description.includes(q) ||
        brand.includes(q) ||
        category.includes(q)
      );
    });
  }

}
