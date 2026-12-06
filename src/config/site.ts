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
      href: "/movies",
    },
    {
      title: "Now Showing",
      href: "/movies?status=now-showing",
    },
    {
      title: "Upcoming",
      href: "/movies?status=upcoming",
    },
    {
      title: "Talent Directory",
      href: "/people",
    },
  ],
  adminNav: [
    {
      title: "Dashboard",
      href: "/admin",
      icon: "LayoutDashboard",
    },
    {
      title: "Movies",
      href: "/admin/movies",
      icon: "Film",
    },
    {
      title: "People & Talent",
      href: "/admin/people",
      icon: "Users",
    },
    {
      title: "Companies",
      href: "/admin/companies",
      icon: "Building2",
    },
    {
      title: "Banners",
      href: "/admin/banners",
      icon: "Images",
    },
    {
      title: "Master Data",
      href: "/admin/master-data",
      icon: "Database",
    },
    {
      title: "User Management",
      href: "/admin/users",
      icon: "ShieldAlert",
    },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
