export interface Route {
  id: number;
  name: string;
}

export interface Feedback {
  id: number;
  route_id: number;
  route: string;
  user_id: string;
  rating: number;
  comment: string;
  trip_date: string;
}

export interface AnalyticsItem {
  id: number;
  route: string;
  avg_rating: number | null;
}
