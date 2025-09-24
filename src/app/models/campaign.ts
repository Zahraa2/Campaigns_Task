export interface Campaign {
  id: number;
  name: string;
  goal: number;
  currentAmount: number;
  imageUrl: string;
  description?: string;
  donors?: Donor[];
}

export interface Donor {
  name: string;
  amount: number;
}

export interface DonationEvent {
  type: 'donation';
  campaignId: number;
  amount: number;
  donorName?: string;
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{
      line: number;
      column: number;
    }>;
    path?: string[];
  }>;
}

export interface CampaignDetailsResponse {
  campaign: Campaign;
}
