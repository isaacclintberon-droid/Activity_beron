
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  username = '';
  password = '';

  login() {
    if (this.username === 'admin' && this.password === 'admin123') {
      alert('Welcome Admin!');
    } else if (this.username === 'user' && this.password === 'user123') {
      alert('Welcome User!');
    } else {
      alert('Invalid username or password');
    }
    this.username = '';
    this.password = '';
  }
}