import { ROUTES } from "@/config/routes";

/**
 * CineTrack Platform Site Configuration & Metadata
 */

export const siteConfig = {
  name: "CineTrack",
  tagline: "Global Movie Discovery & Management Platform",
  description:
    "Explore, curate, and discover films across all global cinema industries, languages, and cultures.",
  url: "https://cinetrack.com",
  ogImage: "https://cinetrack.com/og.jpg",
  links: {
    github: "https://github.com",
  },
  mainNav: [
    {
      title: "Discover",
      href: ROUTES.PUBLIC.MOVIES,
    },
    {
      title: "Now Showing",
      href: ROUTES.PUBLIC.MOVIES_NOW_SHOWING,
    },
    {
      title: "Upcoming",
      href: ROUTES.PUBLIC.MOVIES_UPCOMING,
    },
    {
      title: "Talent Directory",
      href: ROUTES.PUBLIC.PEOPLE,
    },
  ],
  adminNav: [
    {
      title: "Dashboard",
      href: ROUTES.ADMIN.DASHBOARD,
      icon: "LayoutDashboard",
    },
    {
      title: "Movies",
      href: ROUTES.ADMIN.MOVIES,
      icon: "Film",
    },
    {
      title: "People & Talent",
      href: ROUTES.ADMIN.PEOPLE,
      icon: "Users",
    },
    {
      title: "Companies",
      href: ROUTES.ADMIN.COMPANIES,
      icon: "Building2",
    },
    {
      title: "Banners",
      href: ROUTES.ADMIN.BANNERS,
      icon: "Images",
    },
    {
      title: "Master Data",
      href: ROUTES.ADMIN.MASTER_DATA,
      icon: "Database",
    },
    {
      title: "User Management",
      href: ROUTES.ADMIN.USERS,
      icon: "ShieldAlert",
    },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
