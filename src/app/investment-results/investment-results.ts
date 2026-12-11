import { Component, input } from '@angular/core';
import { InvestmentResultData } from '../investment.model';

@Component({
  selector: 'app-investment-results',
  imports: [],
  templateUrl: './investment-results.html',
  styleUrl: './investment-results.css',
})
export class InvestmentResults {
  results = input<InvestmentResultData[]>();
}
