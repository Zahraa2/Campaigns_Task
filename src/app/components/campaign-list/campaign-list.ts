import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CampaignService } from '../../services/campaign';
import { Campaign } from '../../models/campaign';

@Component({
  selector: 'app-campaign-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './campaign-list.html',
  styleUrls: ['./campaign-list.scss']
})
export class CampaignListComponent implements OnInit, OnDestroy {
  campaigns: Campaign[] = [];
  loading = true;
  error: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private campaignService: CampaignService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCampaigns();
    this.subscribeToUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCampaigns(): void {
    this.campaignService.getCampaigns()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (campaigns) => {
          this.campaigns = campaigns;
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load campaigns';
          this.loading = false;
          console.error('Error loading campaigns:', error);
        }
      });
  }

  private subscribeToUpdates(): void {
    // Subscribe to real-time campaign updates
    this.campaignService.campaigns$
      .pipe(takeUntil(this.destroy$))
      .subscribe(campaigns => {
        this.campaigns = campaigns;
      });

    // Subscribe to error notifications
    this.campaignService.errors$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        this.error = error;
        setTimeout(() => this.error = null, 5000); // Auto-hide after 5 seconds
      });
  }

  onCampaignClick(campaignId: number): void {
    this.router.navigate(['/campaigns', campaignId]);
  }

  getProgressPercentage(campaign: Campaign): number {
    return Math.min((campaign.currentAmount / campaign.goal) * 100, 100);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
}
