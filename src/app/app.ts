import { Component } from '@angular/core';
import { Header } from './header/header';
import { UserInput } from './user-input/user-input';
import { InvestmentInputData } from './investment.model';

@Component({
  imports: [Header, UserInput],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  onCalculateInvestmentResults(data: InvestmentInputData) {
    console.log(data);
  }
}
