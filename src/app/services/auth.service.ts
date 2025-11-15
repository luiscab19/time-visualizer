import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor() {
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  register(userData: { username: string; email: string; password: string }): boolean {
    const username = userData.username.trim();
    const email = userData.email.trim().toLowerCase();
    const users = this.getUsers();
    const existingUser = users.find(u => u.username === username || u.email === email);

    if (existingUser) {
      return false;
    }

    const newUser: User = {
      id: Date.now(),
      username,
      email,
      password: userData.password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    // ensure unique set (in case of race conditions) by deduping
    const deduped = users.reduce((acc: User[], u) => {
      if (!acc.find(x => x.username === u.username || x.email === u.email)) acc.push(u);
      return acc;
    }, [] as User[]);
    localStorage.setItem('users', JSON.stringify(deduped));
    return true;
  }

  login(username: string, password: string): boolean {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.currentUserSubject.next(user);
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  private getUsers(): User[] {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}