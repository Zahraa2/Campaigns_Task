import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Apollo } from 'apollo-angular';
import { gql } from '@apollo/client/core';
import { Observable, Subject, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Campaign, DonationEvent, GraphQLResponse, CampaignDetailsResponse } from '../models/campaign';
import { environment } from '../../environments/environment';

const GET_CAMPAIGN_DETAILS = gql`
  query getCampaignDetails($campaignId: ID!) {
    campaign(id: $campaignId) {
      id
      name
      goal
      currentAmount
      description
      imageUrl
      donors {
        name
        amount
      }
    }
  }
`;

@Injectable({
  providedIn: 'root'
})
export class CampaignService {
  private readonly baseUrl = 'https://raise-right-assessment-mocks.up.railway.app';
  private readonly wsUrl = 'wss://raise-right-assessment-mocks.up.railway.app/ws';
  
  private campaignsSubject = new BehaviorSubject<Campaign[]>([]);
  public campaigns$ = this.campaignsSubject.asObservable();
  
  private donationUpdatesSubject = new Subject<DonationEvent>();
  public donationUpdates$ = this.donationUpdatesSubject.asObservable();
  
  private errorSubject = new Subject<string>();
  public errors$ = this.errorSubject.asObservable();
  
  private websocket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(
    private http: HttpClient,
    private apollo: Apollo
  ) {
    this.initializeWebSocket();
  }

  getCampaigns(): Observable<Campaign[]> {
    return this.http.get<Campaign[]>(`${environment.apiUrl}/campaigns`)
      .pipe(
        tap(() => this.clearError()),
        catchError((error: HttpErrorResponse) => {
          const errorMessage = 'Failed to load campaigns. Please try again later.';
          this.handleError(errorMessage);
          return of([]); // Return empty array on error
        })
      );
  }

  getCampaignDetails(id: number): Observable<{ campaign: Campaign | null; hasErrors: boolean }> {
    return this.apollo.query<CampaignDetailsResponse>({
      query: GET_CAMPAIGN_DETAILS,
      variables: { campaignId: id.toString() },
      errorPolicy: 'all' // This allows partial results with errors
    }).pipe(
      map(result => {
        const hasErrors = result.errors && result.errors.length > 0;
        
        if (hasErrors) {
          this.errorSubject.next('Some campaign details could not be loaded');
        }
        
        return {
          campaign: result.data?.campaign || null,
          hasErrors: !!hasErrors
        };
      }),
      catchError(error => {
        this.errorSubject.next('Failed to fetch campaign details');
        return [{
          campaign: null,
          hasErrors: true
        }];
      })
    );
  }

  private initializeWebSocket(): void {
    if (this.websocket) {
      this.websocket.close();
    }

    try {
      this.websocket = new WebSocket(environment.websocketUrl);
      
      this.websocket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'donation') {
            this.donationUpdatesSubject.next(data as DonationEvent);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.websocket.onclose = () => {
        console.log('WebSocket disconnected');
        this.scheduleReconnect();
      };

      this.websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.handleError('Real-time updates temporarily unavailable');
      };
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      this.handleError('Real-time updates temporarily unavailable');
    }
  }

  private updateCampaignAmount(campaignId: number, donationAmount: number): void {
    const currentCampaigns = this.campaignsSubject.value;
    const updatedCampaigns = currentCampaigns.map(campaign => {
      if (campaign.id === campaignId) {
        return {
          ...campaign,
          currentAmount: campaign.currentAmount + donationAmount
        };
      }
      return campaign;
    });
    this.campaignsSubject.next(updatedCampaigns);
  }

  ngOnDestroy(): void {
    if (this.websocket) {
      this.websocket.close();
    }
  }

  private clearError(): void {
    this.errorSubject.next('');
  }

  private handleError(message: string): void {
    this.errorSubject.next(message);
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      setTimeout(() => {
        console.log(`Attempting WebSocket reconnection (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.initializeWebSocket();
      }, delay);
    } else {
      console.error('Max WebSocket reconnection attempts reached');
      this.handleError('Real-time updates are currently unavailable');
    }
  }
}
