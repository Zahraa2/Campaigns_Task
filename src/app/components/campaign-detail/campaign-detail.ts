import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { CampaignService } from '../../services/campaign';
import { Campaign, DonationEvent } from '../../models/campaign';

@Component({
  selector: 'app-campaign-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './campaign-detail.html',
  styleUrls: ['./campaign-detail.scss']
})
export class CampaignDetailComponent implements OnInit, OnDestroy {
  campaign: Campaign | null = null;
  loading = true;
  error: string | null = null;
  hasPartialErrors = false;
  partialErrorMessage = 'Some campaign details may be incomplete due to connectivity issues.';
  campaignId: number | null = null;
  donationAmount: number | null = null;
  
  // Enhanced donation properties
  quickAmounts: number[] = [10, 25, 50, 100];
  selectedQuickAmount: number | null = null;
  customDonationAmount: number | null = null;
  donorName: string = '';
  donationError: string | null = null;
  isProcessingDonation: boolean = false;
  donationSuccess: boolean = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private campaignService: CampaignService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = parseInt(params['id'], 10);
        if (isNaN(id)) {
          this.router.navigate(['/']);
          return;
        }
        this.campaignId = id;
        this.loadCampaignDetails(id);
      });

    this.subscribeToUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCampaignDetails(id: number): void {
    this.loading = true;
    this.error = null;
    this.hasPartialErrors = false;

    this.campaignService.getCampaignDetails(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.campaign = result.campaign;
          this.hasPartialErrors = result.hasErrors;
          this.loading = false;
          
          if (!result.campaign) {
            this.error = 'Campaign not found';
          }
        },
        error: (error) => {
          this.error = 'Failed to load campaign details';
          this.loading = false;
          console.error('Error loading campaign details:', error);
        }
      });
  }

  private subscribeToUpdates(): void {
    // Subscribe to real-time donation updates
    this.campaignService.donationUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe((donation: DonationEvent) => {
        if (this.campaign && donation.campaignId === this.campaign.id) {
          // Update the campaign amount
          this.campaign = {
            ...this.campaign,
            currentAmount: this.campaign.currentAmount + donation.amount
          };

          // Add a new donor to the list (simulated donor info)
          if (this.campaign.donors) {
            const donorName = donation.donorName || 'Anonymous Donor';
            this.campaign.donors = [
              { name: donorName, amount: donation.amount },
              ...this.campaign.donors
            ];
          } else {
            // Initialize donors array if it doesn't exist
            const donorName = donation.donorName || 'Anonymous Donor';
            this.campaign.donors = [
              { name: donorName, amount: donation.amount }
            ];
          }
        }
      });

    // Subscribe to error notifications
    this.campaignService.errors$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        if (error.includes('campaign details')) {
          this.hasPartialErrors = true;
        }
      });
  }

  dismissPartialError(): void {
    this.hasPartialErrors = false;
  }

  onBackClick(): void {
    this.router.navigate(['/']);
  }

  onDonateClick(): void {
    // Validate donation amount
    if (!this.customDonationAmount || this.customDonationAmount <= 0) {
      alert('Please enter a valid donation amount');
      return;
    }

    // Get donor name or use 'Anonymous' if not provided
    const donorName = this.donorName?.trim() || 'Anonymous Donor';
    
    // Log the donation (in a real app, this would make an API call)
    console.log('Donation submitted:', {
      campaignId: this.campaign?.id,
      amount: this.customDonationAmount,
      donorName: donorName
    });

    // Show success message
    alert(`Thank you ${donorName}! Your donation of $${this.customDonationAmount} has been submitted.`);

    // Reset the form
    this.customDonationAmount = null;
    this.donorName = '';
  }

  onShareClick(): void {
    // Dummy action - would normally open share modal
    console.log('Share button clicked for campaign:', this.campaign?.id);
  }

  getDonorCount(): number {
    return this.campaign?.donors?.length || 0;
  }

  getProgressPercentage(): number {
    if (!this.campaign) return 0;
    return Math.min((this.campaign.currentAmount / this.campaign.goal) * 100, 100);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  trackByDonor(index: number, donor: any): string {
    return `${donor.name}-${donor.amount}-${index}`;
  }

  getDonorInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  // Enhanced donation methods
  selectQuickAmount(amount: number): void {
    this.selectedQuickAmount = amount;
    this.customDonationAmount = null;
    this.donationError = null;
    this.donationSuccess = false;
  }

  onCustomAmountChange(): void {
    this.selectedQuickAmount = null;
    this.donationError = null;
    this.donationSuccess = false;
    this.validateDonationAmount();
  }

  getFinalDonationAmount(): number {
    if (this.selectedQuickAmount) {
      return this.selectedQuickAmount;
    }
    return this.customDonationAmount || 0;
  }

  validateDonationAmount(): void {
    const amount = this.getFinalDonationAmount();
    
    if (amount <= 0) {
      this.donationError = null; // Don't show error for empty amount
      return;
    }
    
    if (amount < 1) {
      this.donationError = 'Minimum donation amount is $1';
      return;
    }
    
    if (amount > 10000) {
      this.donationError = 'Maximum donation amount is $10,000';
      return;
    }
    
    if (this.customDonationAmount && !Number.isInteger(this.customDonationAmount)) {
      this.donationError = 'Please enter a whole dollar amount';
      return;
    }
    
    this.donationError = null;
  }

  async onEnhancedDonateClick(): Promise<void> {
    const amount = this.getFinalDonationAmount();
    
    if (amount <= 0) {
      this.donationError = 'Please select or enter a donation amount';
      return;
    }

    this.validateDonationAmount();
    if (this.donationError) {
      return;
    }

    this.isProcessingDonation = true;
    this.donationSuccess = false;

    try {
      // Simulate API call
      await this.simulateDonationProcess(amount);
      
      // Success
      this.donationSuccess = true;
      this.resetDonationForm();
      
      // Update campaign amount (simulate real-time update)
      if (this.campaign) {
        this.campaign.currentAmount += amount;
        
        // Add donor to the list for live updates
        const donorName = this.donorName || 'Anonymous Donor';
        if (this.campaign.donors) {
          this.campaign.donors = [
            { name: donorName, amount: amount },
            ...this.campaign.donors
          ];
        } else {
          this.campaign.donors = [
            { name: donorName, amount: amount }
          ];
        }
      }
      
    } catch (error) {
      this.donationError = 'Failed to process donation. Please try again.';
    } finally {
      this.isProcessingDonation = false;
    }
  }

  private async simulateDonationProcess(amount: number): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate random failure (10% chance)
    if (Math.random() < 0.1) {
      throw new Error('Payment processing failed');
    }
    
    console.log('Donation processed:', {
      amount,
      donorName: this.donorName || 'Anonymous',
      campaignId: this.campaign?.id
    });
  }

  private resetDonationForm(): void {
    this.selectedQuickAmount = null;
    this.customDonationAmount = null;
    this.donorName = '';
    this.donationError = null;
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      this.donationSuccess = false;
    }, 5000);
  }
}
