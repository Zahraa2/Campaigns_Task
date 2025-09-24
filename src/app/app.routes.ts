import { Routes } from '@angular/router';
import { CampaignListComponent } from './components/campaign-list/campaign-list';
import { CampaignDetailComponent } from './components/campaign-detail/campaign-detail';

export const routes: Routes = [
  { path: '', redirectTo: '/campaigns', pathMatch: 'full' },
  { path: 'campaigns', component: CampaignListComponent },
  { path: 'campaigns/:id', component: CampaignDetailComponent },
  { path: '**', redirectTo: '/campaigns' }
];
