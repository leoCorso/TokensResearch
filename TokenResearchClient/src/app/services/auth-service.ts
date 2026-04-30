import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, finalize, Observable, tap } from 'rxjs';
import { AuthenticationResponse } from '../interfaces/authentication-response';
import { LoginRequest } from '../interfaces/login-request';
import { environment } from '../../environments/environment.development';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public loggedIn = signal<boolean>(false);
  private httpClient = inject(HttpClient);
  private router = inject(Router);
  private accessTokenKey = 'access_token';
  private accessTokenExpKey = 'access_token_exp';
  public refreshingToken = false;

  public initUser(): void {
    const hasToken = localStorage.getItem(this.accessTokenKey);
    if(hasToken){
      this.loggedIn.set(true);
    }
    if(hasToken && this.tokenInvalid()) {
      this.refreshToken();
    }
  }
  public login(loginRequest: LoginRequest): Observable<AuthenticationResponse> {
    const url = [environment.api.uri, 'Auth', 'Login'].join('/');
    const login = this.httpClient.post<AuthenticationResponse>(url, loginRequest, { withCredentials: true }).pipe(tap(authResponse => {
      if(authResponse.success){
        this.loggedIn.set(true);
        this.storeAccessToken(authResponse);
        this.router.navigate(['login']);
      }
    }));
    return login;
  }
  public logout(): Observable<void> {
    const url = [environment.api.uri, 'Auth', 'Logout'].join('/');
    return this.httpClient.post<void>(url, {}, { withCredentials: true }).pipe(
      finalize(() => {
        this.clearAccessToken();
        this.loggedIn.set(false);
        this.router.navigate(['login']);
      })
    );
  }
  public refreshToken(): Observable<AuthenticationResponse> {
    if(this.refreshingToken){
      return EMPTY;
    }
    this.refreshingToken = true;
    const url = [environment.api.uri, 'Auth', 'RefreshToken'].join('/');
    return this.httpClient.post<AuthenticationResponse>(url, {}, { withCredentials: true }).pipe(tap(authResponse => {
      if(authResponse.success){
        this.loggedIn.set(true);
        this.storeAccessToken(authResponse);
      }
      else {
        this.loggedIn.set(false);
        this.clearAccessToken();
      }
      this.refreshingToken = false;
    }));
  }
  private storeAccessToken(authInfo: AuthenticationResponse): void {
    localStorage.setItem(this.accessTokenKey, authInfo.accessToken!);
    localStorage.setItem(this.accessTokenExpKey, new Date(authInfo.expiration!).toISOString());
  }
  private clearAccessToken(): void {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.accessTokenExpKey);
  }
  public tokenInvalid(): boolean {
    const tokenExpiration = localStorage.getItem(this.accessTokenExpKey);
    if(!tokenExpiration || new Date(tokenExpiration) < new Date()){
      return  true;
    }
    return false;
  }
  public getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }
}
