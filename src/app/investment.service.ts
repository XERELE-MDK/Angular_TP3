import { Service, signal } from '@angular/core';
import { InvestmentInputData, InvestmentResultData } from './investment.model';

@Service()
export class InvestmentService {
  // État privé : seul le service peut le modifier.
  private resultsData = signal<InvestmentResultData[] | undefined>(undefined);

  // Vue publique en lecture seule.
  readonly results = this.resultsData.asReadonly();

  calculate(data: InvestmentInputData) {
    const { initialInvestment, annualInvestment, expectedReturn, duration } = data;
    const annualData: InvestmentResultData[] = [];
    let investmentValue = initialInvestment;

    for (let i = 0; i < duration; i++) {
      const year = i + 1;
      const interestEarnedInYear = investmentValue * (expectedReturn / 100);
      investmentValue += interestEarnedInYear + annualInvestment;
      const totalInterest = investmentValue - annualInvestment * year - initialInvestment;
      annualData.push({
        year,
        interest: interestEarnedInYear,
        valueEndOfYear: investmentValue,
        annualInvestment,
        totalInterest,
        totalAmountInvested: initialInvestment + annualInvestment * year,
      });
    }

    this.resultsData.set(annualData);
  }

  reset() {
    this.resultsData.set(undefined);
  }
}
