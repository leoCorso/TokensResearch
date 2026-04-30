import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet, RouterLinkWithHref, RouterLink, Router } from '@angular/router';
import { AuthService } from './services/auth-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('TokenResearchClient');
  public authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit(): void {
    this.authService.initUser();  
  }
  public toggleAuth(): void {
    if(this.authService.loggedIn()){
      this.authService.logout().subscribe();
    }
    else {
      this.router.navigate(['login']);
    }
  }
}
