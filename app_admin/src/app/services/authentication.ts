import { Inject, Injectable, signal } from '@angular/core';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from './trip-data';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  public loggedIn = signal<boolean>(false);

  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) {
    this.loggedIn.set(this.hasValidToken());
  }

  public getToken(): string {
    return this.storage.getItem('travlr-token') || '';
  }

  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
    this.loggedIn.set(this.hasValidToken());
  }

  public logout(): void {
    this.storage.removeItem('travlr-token');
    this.loggedIn.set(false);
  }

  private hasValidToken(): boolean {
    const token: string = this.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp > (Date.now() / 1000);
      } catch {
        return false;
      }
    }
    return false;
  }

  public isLoggedIn(): boolean {
    const valid = this.hasValidToken();
    if (this.loggedIn() !== valid) {
      this.loggedIn.set(valid);
    }
    return this.loggedIn();
  }

  public getCurrentUser(): User {
    const token: string = this.getToken();
    const { email, name } = JSON.parse(atob(token.split('.')[1]));
    return { email, name } as User;
  }

  public login(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.login(user, passwd).pipe(
      tap((value: AuthResponse) => {
        if (value && value.token) {
          this.saveToken(value.token);
        }
      })
    );
  }

  public register(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.register(user, passwd).pipe(
      tap((value: AuthResponse) => {
        if (value && value.token) {
          this.saveToken(value.token);
        }
      })
    );
  }
}