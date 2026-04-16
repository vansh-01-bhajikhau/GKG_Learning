import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'search',
  standalone: true
})
export class SearchPipe implements PipeTransform {

  transform(data: any[], searchText: string): any[] {

    if (!data || !searchText) {
      return data;
    }

    searchText = searchText.toLowerCase();

    return data.filter(item =>

      item.title?.toLowerCase().includes(searchText) ||

      item.description?.toLowerCase().includes(searchText) ||

      item.price?.toString().toLowerCase().includes(searchText) ||

      item.instructor?.username?.toLowerCase().includes(searchText)

    );

  }

}