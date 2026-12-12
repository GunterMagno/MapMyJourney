import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { LocalApiService } from '../core/services/local-api.service';
import { DataPersistenceService } from './data-persistence.service';
import { User, AuthResponse } from '../core/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = inject(LocalApiService);
  private persistence = inject(DataPersistenceService);
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasValidToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.getToken();
    const user = this.getUserFromStorage();
    if (token && user) {
      this.isAuthenticatedSubject.next(true);
      this.currentUserSubject.next(user);
    }
  }

  /**
   * Login con persistencia local (LocalApiService)
   * POST /api/users/login
   */
  login(email: string, password: string): Observable<AuthResponse> {
    console.log('AuthService.login called with:', email);
    return this.api.login(email, password).pipe(
      tap(response => {
        console.log('Login response:', response);
        this.persistence.setToken(response.token);
        this.persistence.setCurrentUser(response.user);
        this.currentUserSubject.next(response.user);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Signup con persistencia local (LocalApiService)
   * POST /api/users/register
   */
  signup(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.api.register(name, email, password).pipe(
      tap(response => {
        this.persistence.setToken(response.token);
        this.persistence.setCurrentUser(response.user);
        this.currentUserSubject.next(response.user);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        console.error('Signup error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout - limpia tokens y datos de usuario
   */
  logout(): void {
    this.api.logout();
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Obtiene el JWT token del localStorage (vía persistence)
   */
  getToken(): string | null {
    return this.persistence.getToken();
  }

  /**
   * Verifica si existe un token válido
   */
  hasValidToken(): boolean {
    const token = this.getToken();
    return !!token && token.length > 0;
  }

  /**
   * Obtiene el usuario actual desde localStorage
   */
  private getUserFromStorage(): User | null {
    return this.persistence.getCurrentUser();
  }

  /**
   * Obtiene el usuario actual de forma síncrona
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Verifica si está autenticado (síncrono)
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Alias de isAuthenticated() - usado por guards
   */
  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica que el token sea válido llamando al endpoint GET /api/users/me
   */
  verifyToken(): Observable<User> {
    if (!this.hasValidToken()) {
      return throwError(() => new Error('No valid token found'));
    }

    return this.api.getMe().pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        this.persistence.setCurrentUser(user);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        console.warn('Token verification failed:', error.status);
        this.logout();
        return throwError(() => error);
      })
    );
  }
}
