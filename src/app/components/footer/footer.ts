import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Types for better type safety
interface SocialLink {
  name: string;
  url: string;
  ariaLabel: string;
  icon: string;
}

interface FooterLink {
  label: string;
  url: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface SubscriptionState {
  isLoading: boolean;
  message: string | null;
  type: 'success' | 'error' | null;
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './footer.html',
  styleUrls: ['./footer.scss']
})
export class FooterComponent {
  // Reactive state management with signals
  emailAddress = signal('');
  isSubscribing = signal(false);
  subscriptionState = signal<SubscriptionState>({
    isLoading: false,
    message: null,
    type: null
  });
  
  // Computed signals for derived state
  isEmailValid = computed(() => {
    const email = this.emailAddress();
    return email.length > 0 && this.isValidEmail(email);
  });

  canSubscribe = computed(() => {
    return this.isEmailValid() && !this.isSubscribing();
  });

  // Footer navigation data
  readonly footerSections: FooterSection[] = [
    {
      title: 'Company',
      links: [
        { label: 'About Raise Right', url: '/about' },
        { label: 'Careers', url: '/careers' },
        { label: 'Assessment Tasks', url: '/assessments' },
        { label: 'Contact HR', url: '/contact-hr' }
      ]
    },
    {
      title: 'For Candidates',
      links: [
        { label: 'Job Opportunities', url: '/jobs' },
        { label: 'Application Process', url: '/application-process' },
        { label: 'Interview Guidelines', url: '/interview-guidelines' },
        { label: 'Assessment Help', url: '/assessment-help' }
      ]
    },
    {
      title: 'HR Support',
      links: [
        { label: 'HR Contact', url: '/hr-contact' },
        { label: 'Assessment Guidelines', url: '/assessment-guidelines' },
        { label: 'Submission Portal', url: '/submissions' },
        { label: 'FAQ', url: '/faq' }
      ]
    }, 
    {
      title: 'Legal & Policies',
      links: [
        { label: 'Privacy Policy', url: '/privacy' },
        { label: 'Terms of Service', url: '/terms' },
        { label: 'Assessment Terms', url: '/assessment-terms' },
        { label: 'Equal Opportunity', url: '/equal-opportunity' }
      ]
    }
  ];
 

  readonly currentYear = new Date().getFullYear();

  /**
   * Handles newsletter subscription
   */
  async subscribeToNewsletter(): Promise<void> {
    if (!this.canSubscribe()) {
      this.showValidationError();
      return;
    }

    this.isSubscribing.set(true);
    this.subscriptionState.set({
      isLoading: true,
      message: null,
      type: null
    });
    
    try {
      // Simulate API call with timeout
      await this.simulateApiCall();
      
      // Success state
      this.subscriptionState.set({
        isLoading: false,
        message: 'Thank you for subscribing to our newsletter!',
        type: 'success'
      });
      
      // Clear the input
      this.emailAddress.set('');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        this.subscriptionState.set({
          isLoading: false,
          message: null,
          type: null
        });
      }, 3000);
      
    } catch (error) {
      // Error state
      this.subscriptionState.set({
        isLoading: false,
        message: 'Something went wrong. Please try again.',
        type: 'error'
      });
      
      console.error('Newsletter subscription failed:', error);
    } finally {
      this.isSubscribing.set(false);
    }
  }

  /**
   * Updates email address from input event
   */
  updateEmailAddress(value: string): void {
    this.emailAddress.set(value.trim());
    
    // Clear any previous subscription messages when user starts typing
    if (this.subscriptionState().message) {
      this.subscriptionState.set({
        isLoading: false,
        message: null,
        type: null
      });
    }
  }

  /**
   * Validates email format using regex
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Shows validation error for invalid email
   */
  private showValidationError(): void {
    if (!this.isEmailValid()) {
      this.subscriptionState.set({
        isLoading: false,
        message: 'Please enter a valid email address.',
        type: 'error'
      });
    }
  }

  /**
   * Simulates API call for newsletter subscription
   */
  private simulateApiCall(): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 90% success rate
        if (Math.random() > 0.1) {
          console.log('Newsletter subscription successful for:', this.emailAddress());
          resolve();
        } else {
          reject(new Error('Network error'));
        }
      }, 1000);
    });
  }

  /**
   * Handles keyboard navigation for accessibility
   */
  onKeyDown(event: KeyboardEvent, action: () => void): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  }
}