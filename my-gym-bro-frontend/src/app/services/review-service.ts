import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from './authentication.service';
import { inject, Injectable } from '@angular/core';


@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  url=`http://localhost:4001/review`
  authenticationService = inject(AuthenticationService);
  private http = inject(HttpClient);
   submitAddReviewRequest(data: any){
 
    return this.http.post<any>(`${this.url}`,JSON.stringify(data), {
            headers: {
                'Content-Type': 'application/json', 
                'Authorization': `${localStorage.getItem(this.authenticationService.TOKEN_LOCAL_STORAGE_KEY)}`
            }
    });
}
 getReviews(data:any){
    let searchParams = '';
    for (const key in data) {
      if (data[key] !== undefined) {
        searchParams += `${key.toString()}=${data[key]}&`;
      }
    }
    searchParams = searchParams.slice(0, -1);
    
      const token = this.authenticationService.token;
     
      return this.http.get<any>(`${this.url}?${searchParams}`, {
            headers: {
                'Authorization': `${localStorage.getItem(this.authenticationService.TOKEN_LOCAL_STORAGE_KEY)}`
            }
    });
    
  }

}