import { cn } from "../../../lib/utils.js";
import { NavFavorites } from "./nav-favorites.js";
import { NavMain } from "./nav-main.js";
import { NavSecondary } from "./nav-secondary.js";
import { NavWorkspaces } from "./nav-workspaces.js";
import { TeamSwitcher } from "./team-switcher.js";
import { Sidebar, SidebarContent, SidebarHeader, SidebarRail } from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

// This is sample data.
const data = {
  teams: [
    { name: "Acme Inc", logo: <Icon name="terminal" />, plan: "Enterprise" },
    { name: "Acme Corp.", logo: <Icon name="audio-lines" />, plan: "Startup" },
    { name: "Evil Corp.", logo: <Icon name="terminal" />, plan: "Free" },
  ],
  navMain: [
    { title: "Search", url: "#", icon: <Icon name="search" /> },
    { title: "Ask AI", url: "#", icon: <Icon name="sparkles" /> },
    { title: "Home", url: "#", icon: <Icon name="house" />, isActive: true },
    { title: "Inbox", url: "#", icon: <Icon name="inbox" />, badge: "10" },
  ],
  navSecondary: [
    { title: "Calendar", url: "#", icon: <Icon name="calendar" /> },
    { title: "Settings", url: "#", icon: <Icon name="settings-2" /> },
    { title: "Templates", url: "#", icon: <Icon name="blocks" /> },
    { title: "Trash", url: "#", icon: <Icon name="trash-2" /> },
    { title: "Help", url: "#", icon: <Icon name="message-circle-question" /> },
  ],
  favorites: [
    { name: "Project Management & Task Tracking", url: "#", emoji: "📊" },
    { name: "Family Recipe Collection & Meal Planning", url: "#", emoji: "🍳" },
    { name: "Fitness Tracker & Workout Routines", url: "#", emoji: "💪" },
    { name: "Book Notes & Reading List", url: "#", emoji: "📚" },
    { name: "Sustainable Gardening Tips & Plant Care", url: "#", emoji: "🌱" },
    { name: "Language Learning Progress & Resources", url: "#", emoji: "🗣️" },
    { name: "Home Renovation Ideas & Budget Tracker", url: "#", emoji: "🏠" },
    { name: "Personal Finance & Investment Portfolio", url: "#", emoji: "💰" },
    { name: "Movie & TV Show Watchlist with Reviews", url: "#", emoji: "🎬" },
    { name: "Daily Habit Tracker & Goal Setting", url: "#", emoji: "✅" },
  ],
  workspaces: [
    {
      name: "Personal Life Management", emoji: "🏠",
      pages: [
        { name: "Daily Journal & Reflection", url: "#", emoji: "📔" },
        { name: "Health & Wellness Tracker", url: "#", emoji: "🍏" },
        { name: "Personal Growth & Learning Goals", url: "#", emoji: "🌟" },
      ],
    },
    {
      name: "Professional Development", emoji: "💼",
      pages: [
        { name: "Career Objectives & Milestones", url: "#", emoji: "🎯" },
        { name: "Skill Acquisition & Training Log", url: "#", emoji: "🧠" },
        { name: "Networking Contacts & Events", url: "#", emoji: "🤝" },
      ],
    },
    {
      name: "Creative Projects", emoji: "🎨",
      pages: [
        { name: "Writing Ideas & Story Outlines", url: "#", emoji: "✍️" },
        { name: "Art & Design Portfolio", url: "#", emoji: "🖼️" },
        { name: "Music Composition & Practice Log", url: "#", emoji: "🎵" },
      ],
    },
    {
      name: "Home Management", emoji: "🏡",
      pages: [
        { name: "Household Budget & Expense Tracking", url: "#", emoji: "💰" },
        { name: "Home Maintenance Schedule & Tasks", url: "#", emoji: "🔧" },
        { name: "Family Calendar & Event Planning", url: "#", emoji: "📅" },
      ],
    },
    {
      name: "Travel & Adventure", emoji: "🧳",
      pages: [
        { name: "Trip Planning & Itineraries", url: "#", emoji: "🗺️" },
        { name: "Travel Bucket List & Inspiration", url: "#", emoji: "🌎" },
        { name: "Travel Journal & Photo Gallery", url: "#", emoji: "📸" },
      ],
    },
  ],
};

// Sciter: the sidebar container is absolute (not fixed) so the page fills its container.
export function SidebarLeft(props = {}) {
  return <Sidebar {...props} class={cn("border-r-0", "absolute h-full", props.containerClass)}>
    <SidebarHeader>
      <TeamSwitcher teams={data.teams} />
      <NavMain items={data.navMain} />
    </SidebarHeader>
    <SidebarContent>
      <NavFavorites favorites={data.favorites} />
      <NavWorkspaces workspaces={data.workspaces} />
      <NavSecondary items={data.navSecondary} class="mt-auto" />
    </SidebarContent>
    <SidebarRail />
  </Sidebar>;
}
