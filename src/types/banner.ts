/**
 * Promotional Banners & Hero Carousels
 */

export interface Banner {
  _id: string;
  title: string;
  subtitle?: string | null;
  desktopImageUrl: string; // Manual HTTPS landscape image URL
  mobileImageUrl?: string | null; // Manual HTTPS portrait/square image URL
  movieId?: string | null; // Optional linked Movie._id
  ctaLabel?: string | null; // e.g. "Explore Movie", "Watch Trailer"
  ctaLink?: string | null;
  displayOrder: number;
  isActive: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
