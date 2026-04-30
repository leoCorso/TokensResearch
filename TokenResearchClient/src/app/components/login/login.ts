import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { LoginRequest } from '../../interfaces/login-request';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private authService = inject(AuthService);
  public returnUrl: string = '/';
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  public loginForm = new FormGroup({
    username: new FormControl<string | null>(null, [Validators.required]),
    password: new FormControl<string | null>(null, [Validators.required])
  });

  ngOnInit(): void {
    this.returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'] ?? '/';
  }
  public login(): void {
    const loginValues = this.loginForm.value;;
    const loginRequest: LoginRequest = {
      username: loginValues.username!,
      password: loginValues.password!
    };
    this.authService.login(loginRequest).subscribe({
      next: () => {
        console.log(`Return Url: ${this.returnUrl}`);
        this.router.navigate([this.returnUrl]);
      }
    })
  }
}
