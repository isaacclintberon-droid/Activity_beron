import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface User {
  name: string;
  email: string;
  password: string;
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

 
  loginEmail = '';
  loginPassword = '';

 
  name = '';
  email = '';
  password = '';
  confirmPassword = '';


  adminEmail = 'admin@hotel.com';
  adminPassword = 'admin123';


  users: User[] = [];

  toggleForms() {
    this.showSignup = !this.showSignup;

    this.loginEmail = '';
    this.loginPassword = '';
    this.name = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
  }

  
  login() {
    if(this.loginEmail === this.adminEmail && this.loginPassword === this.adminPassword) {
      alert('Welcome Admin!');
    } else {
      const foundUser = this.users.find(u => u.email === this.loginEmail && u.password === this.loginPassword);
      if(foundUser) {
        alert(`User Logged In!\nName: ${foundUser.name}\nEmail: ${foundUser.email}`);
      } else {
        alert('Login failed! Please register first or check your credentials.');
      }
    }

    
    this.loginEmail = '';
    this.loginPassword = '';
  }


  signup() {
    if(this.email === this.adminEmail) {
      alert('Admin account cannot register here!');
      return;
    }

    const existing = this.users.find(u => u.email === this.email);
    if(existing) {
      alert('This email is already registered! Please log in.');
      return;
    }

    if(this.name && this.email && this.password && this.confirmPassword) {
      if(this.password !== this.confirmPassword) {
        alert('Passwords do not match!');
        return;
      }

     
      this.users.push({name: this.name, email: this.email, password: this.password});
      alert(`User Registered Successfully!\nName: ${this.name}\nEmail: ${this.email}`);

      
      this.name = '';
      this.email = '';
      this.password = '';
      this.confirmPassword = '';

     
      this.showSignup = false;
    } else {
      alert('Please fill in all fields.');
    }
  }
}