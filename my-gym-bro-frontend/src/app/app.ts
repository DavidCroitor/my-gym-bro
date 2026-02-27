import {Component, HostListener, inject} from '@angular/core';
import {Router, RouterLink, RouterOutlet} from '@angular/router';
import {Home} from './home/home';
import { AuthenticationService } from './services/authentication.service';

@Component({
  selector: 'app-root',
  imports: [Home, RouterLink, RouterOutlet],
  template: `
    <main>
      <header class="brand-name">
        <a [routerLink]="['/']">
          <img class="brand-logo" src="/assets/logo-my-gym-bro.png" alt="logo" aria-hidden="true" />
          <h2 class="brand-title">My Gym Bro</h2>
        </a>
          <button class="go-to-map-button" routerLink="/map">Find gym</button>       
        
        @if(this.authService.isAuthenticated()) {  
          
          <div class="user-menu" (click)="$event.stopPropagation()">
              <button
                class="user-email-button"
                type="button"
                (click)="menuOpen = !menuOpen">
                {{ this.authService.userEmail }}
              </button>
            
              
              @if (menuOpen) {
                <div class="dropdown">
                  @if (this.authService.userRole == 'sala') { 
                      <button type="button" class="dropdown-item-create-gym" (click)="onCreateGym()">Create gym</button>                      
                      <button type="button" class="dropdown-item-create-gym" (click)="onMyGyms()">My gyms</button>                      
                  }
                  <button type="button" class="dropdown-item" (click)="onLogoutButton()">Logout</button>
                </div>
              }
                      
          </div>

        } @else {
          <button class="login-logout-button" (click)=onLoginButton()>Login</button>
        }

        </header>
      <section class="content">
        <router-outlet></router-outlet>
      </section>
    </main>
  `,
  styleUrls: ['./app.css'],
})
export class App {
  router = inject(Router);
  title = 'My Gym Bro';
  onLoginButton(){
    this.router.navigateByUrl('/authentication')
  }
  onCreateGym(){
    this.router.navigateByUrl('/addGym')
  }
  onMyGyms(){
    this.router.navigateByUrl('/my-gyms')
  }
  

  menuOpen = false;


  @HostListener('document:click')
  closeMenuOnOutsideClick() { this.menuOpen = false; }


  authService = inject(AuthenticationService)
  
  onLogoutButton(){
    this.authService.logout();
    this.router.navigateByUrl('')
  }
}
