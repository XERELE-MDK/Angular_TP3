import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InvestmentService } from '../investment.service';

@Component({
  selector: 'app-user-input',
  imports: [FormsModule],
  templateUrl: './user-input.html',
  styleUrl: './user-input.css',
})
export class UserInput {
  initialInvestment = signal(0);
  annualInvestment = signal(0);
  expectedReturn = signal(5);
  duration = signal(10);

  // Un champ number vidé vaut null : Number.isFinite(null) est faux, il est donc refusé.
  isValid = computed(() => {
    const duration = this.duration();
    const isPositiveAmount = (amount: number) => Number.isFinite(amount) && amount >= 0;
    return (
      Number.isFinite(duration) &&
      duration >= 1 &&
      duration <= 50 &&
      isPositiveAmount(this.initialInvestment()) &&
      isPositiveAmount(this.annualInvestment())
    );
  });

  private investmentService = inject(InvestmentService);

  onSubmit() {
    if (!this.isValid()) {
      return;
    }
    this.investmentService.calculate({
      initialInvestment: this.initialInvestment(),
      annualInvestment: this.annualInvestment(),
      expectedReturn: this.expectedReturn(),
      duration: this.duration(),
    });
  }

  onReset() {
    this.initialInvestment.set(0);
    this.annualInvestment.set(0);
    this.expectedReturn.set(5);
    this.duration.set(10);
    this.investmentService.reset();
  }
}
