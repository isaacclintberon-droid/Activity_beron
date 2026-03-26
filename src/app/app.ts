import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface User {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  showSignup = false;

  // Login
  loginEmail = '';
  loginPassword = '';
  loginErrors = { email: '', password: '' };

  // Signup
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  signupErrors = { name: '', email: '', password: '', confirmPassword: '' };

  adminEmail = 'admin@hotel.com';
  adminPassword = 'admin123';

  users: User[] = [
    { name: 'Admin', email: this.adminEmail, password: this.adminPassword, role: 'admin' }
  ];

  loggedInUser: User | null = null;

  toggleForms() {
    this.showSignup = !this.showSignup;
    this.clearFields();
  }

  clearFields() {
    this.loginEmail = '';
    this.loginPassword = '';
    this.name = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.loginErrors = { email: '', password: '' };
    this.signupErrors = { name: '', email: '', password: '', confirmPassword: '' };
  }

  isValidEmail(email: string) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(email);
  }

  login() {
    this.loginErrors = { email: '', password: '' };

    let valid = true;
    if (!this.loginEmail) {
      this.loginErrors.email = 'Email is required';
      valid = false;
    } else if (!this.isValidEmail(this.loginEmail)) {
      this.loginErrors.email = 'Invalid email format';
      valid = false;
    }

    if (!this.loginPassword) {
      this.loginErrors.password = 'Password is required';
      valid = false;
    } else if (this.loginPassword.length < 6) {
      this.loginErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }

    if (!valid) return;

    const foundUser = this.users.find(
      u => u.email === this.loginEmail && u.password === this.loginPassword
    );

    if (foundUser) {
      this.loggedInUser = foundUser;
      this.clearFields();
    } else {
      this.loginErrors.password = 'Login failed! Check credentials or register first.';
    }
  }

  signup() {
    this.signupErrors = { name: '', email: '', password: '', confirmPassword: '' };
    let valid = true;

    if (!this.name) {
      this.signupErrors.name = 'Name is required';
      valid = false;
    } else if (this.name.length < 3) {
      this.signupErrors.name = 'Name must be at least 3 characters';
      valid = false;
    }

    if (!this.email) {
      this.signupErrors.email = 'Email is required';
      valid = false;
    } else if (!this.isValidEmail(this.email)) {
      this.signupErrors.email = 'Invalid email format';
      valid = false;
    } else if (this.users.find(u => u.email === this.email)) {
      this.signupErrors.email = 'This email is already registered';
      valid = false;
    }

    if (!this.password) {
      this.signupErrors.password = 'Password is required';
      valid = false;
    } else if (this.password.length < 6) {
      this.signupErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }

    if (!this.confirmPassword) {
      this.signupErrors.confirmPassword = 'Confirm password is required';
      valid = false;
    } else if (this.password !== this.confirmPassword) {
      this.signupErrors.confirmPassword = 'Passwords do not match';
      valid = false;
    }

    if (!valid) return;

    this.users.push({ name: this.name, email: this.email, password: this.password, role: 'user' });
    this.clearFields();
    this.showSignup = false;
  }

  logout() {
    this.loggedInUser = null;
  }
}