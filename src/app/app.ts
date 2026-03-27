import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

// --- MODELS & "DATABASE" LOGIC ---

interface User {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

class Account {
  private storageKey = 'hotel_users';

  constructor() {
    if (!localStorage.getItem(this.storageKey)) {
      const initialAdmin: User = { 
        name: 'Admin', 
        email: 'admin@hotel.com', 
        password: 'admin123', 
        role: 'admin' 
      };
      localStorage.setItem(this.storageKey, JSON.stringify([initialAdmin]));
    }
  }

  get users(): User[] {
    return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
  }

  addUser(user: User) {
    const currentUsers = this.users;
    currentUsers.push(user);
    this.save(currentUsers);
  }

  deleteUser(email: string) {
    const filtered = this.users.filter(u => u.email !== email);
    this.save(filtered);
  }

  findUser(email: string, password: string): User | undefined {
    return this.users.find(u => u.email === email && u.password === password);
  }

  private save(data: User[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }
}

// --- COMPONENT LOGIC ---

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  // State toggles
  showSignup = false;
  loggedInUser: User | null = null;
  isEditing = false;
  editEmail: string | null = null;

  // Form Models
  loginEmail = '';
  loginPassword = '';
  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  adminEmail = 'admin@hotel.com';
  adminPassword = 'admin123';

  usersAccount = new Account();

  // Search logic
  searchTerm = '';
  private searchSubject = new Subject<string>();
  filteredUsers: User[] = [];

  constructor() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm = term.toLowerCase();
      this.filterTable();
    });
  }

  // --- NAVIGATION & UTILS ---

  toggleForms() {
    this.showSignup = !this.showSignup;
    this.clearForms();
  }

  clearForms() {
    this.loginEmail = '';
    this.loginPassword = '';
    this.name = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
  }

  refreshTable() {
    this.filterTable();
  }

  filterTable() {
    if (!this.loggedInUser) {
      this.filteredUsers = [];
      return;
    }

    this.filteredUsers = this.usersAccount.users.filter(u => {
      // Admin sees everyone. Users see only other users.
      const matchesRole = this.loggedInUser?.role === 'admin' || u.role === 'user';
      const matchesSearch = u.name.toLowerCase().includes(this.searchTerm) || 
                            u.email.toLowerCase().includes(this.searchTerm);
      
      return matchesRole && matchesSearch;
    });
  }

  // --- AUTHENTICATION ---

  login() {
    const foundUser = this.usersAccount.findUser(this.loginEmail, this.loginPassword);
    
    if (foundUser) {
      this.loggedInUser = foundUser;
      this.filterTable();
      this.loginEmail = '';
      this.loginPassword = '';
    } else {
      alert('Login failed! Please check your credentials.');
    }
  }

  logout() {
    this.loggedInUser = null;
    this.filteredUsers = [];
    this.searchTerm = '';
    this.isEditing = false;
  }

  signup() {
    if (this.email === this.adminEmail) {
      alert('Cannot use admin email for registration.');
      return;
    }

    const existing = this.usersAccount.users.find(u => u.email === this.email);
    if (existing) {
      alert('Email already registered!');
      return;
    }

    if (this.name && this.email && this.password && this.confirmPassword) {
      if (this.password !== this.confirmPassword) {
        alert('Passwords do not match!');
        return;
      }

      this.usersAccount.addUser({
        name: this.name,
        email: this.email,
        password: this.password,
        role: 'user'
      });

      alert('Registered Successfully!');
      this.showSignup = false;
      this.clearForms();
    } else {
      alert('Please fill in all fields.');
    }
  }

  // --- DASHBOARD ACTIONS (ADD, EDIT, DELETE) ---

  adminAddUser() {
    const name = prompt("Enter Name:");
    const email = prompt("Enter Email:");
    const pass = prompt("Enter Password:");

    if (name && email && pass) {
      this.usersAccount.addUser({ name, email, password: pass, role: 'user' });
      this.filterTable();
    }
  }

  startEdit(user: User) {
    this.isEditing = true;
    this.editEmail = user.email;
    this.name = user.name;
    this.email = user.email;
    this.password = user.password;
    this.confirmPassword = user.password;
  }

  updateUser() {
    if (this.name && this.email && this.password) {
      // Logic: remove old email record and add updated record
      this.usersAccount.deleteUser(this.editEmail!);
      this.usersAccount.addUser({
        name: this.name,
        email: this.email,
        password: this.password,
        role: 'user'
      });

      alert('User updated successfully!');
      this.cancelEdit();
      this.refreshTable();
    }
  }

  cancelEdit() {
    this.isEditing = false;
    this.editEmail = null;
    this.clearForms();
  }

  deleteUser(email: string) {
    if (confirm(`Delete user ${email}?`)) {
      this.usersAccount.deleteUser(email);
      this.filterTable();
    }
  }

  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }
}