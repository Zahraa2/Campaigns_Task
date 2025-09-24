import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface NavigationLink {
  path: string;
  label: string;
  isActive?: boolean;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent {
  // Using signals for reactive state management
  private readonly _isMobileMenuOpen = signal(false);
  
  // Public readonly signal
  readonly isMobileMenuOpen = this._isMobileMenuOpen.asReadonly();

  // Navigation links configuration
  readonly navigationLinks: NavigationLink[] = [
    { path: '/campaigns', label: 'Campaigns' },
    { path: '/about', label: 'About' }
  ];

  // Computed values for better performance
  readonly mobileMenuAriaExpanded = computed(() => 
    this.isMobileMenuOpen().toString()
  );

  /**
   * Toggles the mobile menu state
   */
  toggleMobileMenu(): void {
    this._isMobileMenuOpen.update(current => !current);
  }

  /**
   * Closes the mobile menu
   */
  closeMobileMenu(): void {
    this._isMobileMenuOpen.set(false);
  }

  /**
   * Handles keyboard navigation for accessibility
   */
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isMobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }
}