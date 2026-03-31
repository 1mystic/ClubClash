import { Calendar, Code, Gamepad2, Palette, Trophy, Users, Zap, BookOpen, Music, Camera } from "lucide-react";

export const CLUBS = [
  {
    id: "coding",
    name: "Coding Club",
    description: "Building the future, one line of code at a time. Hackathons, web dev, and AI.",
    points: 1250,
    color: "bg-school-accent-blue",
    icon: Code,
    members: 42,
    achievements: ["1st Place Regional Hackathon", "Built School App"],
  },
  {
    id: "art",
    name: "Art & Design",
    description: "Expressing creativity through various mediums. Digital art, painting, and sculpture.",
    points: 980,
    color: "bg-school-accent-pink",
    icon: Palette,
    members: 35,
    achievements: ["Spring Art Exhibition", "Mural Project Completion"],
  },
  {
    id: "esports",
    name: "Esports Varsity",
    description: "Competitive gaming and strategy. Valorant, Smash Bros, and League of Legends.",
    points: 1100,
    color: "bg-school-accent-purple",
    icon: Gamepad2,
    members: 50,
    achievements: ["State Finalists 2025", "Charity Stream Raised $500"],
  },
  {
    id: "debate",
    name: "Debate Team",
    description: "Mastering the art of persuasion and critical thinking.",
    points: 850,
    color: "bg-school-accent-yellow",
    icon: Users,
    members: 28,
    achievements: ["Best Speaker Award", "Undefeated Fall Season"],
  },
  {
    id: "music",
    name: "Music Production",
    description: "Producing beats, mixing tracks, and live performances.",
    points: 720,
    color: "bg-school-accent-green",
    icon: Music,
    members: 20,
    achievements: ["Released Winter EP", "Battle of the Bands Winners"],
  },
  {
    id: "photography",
    name: "Photography",
    description: "Capturing moments and telling stories through the lens.",
    points: 640,
    color: "bg-school-accent-blue",
    icon: Camera,
    members: 15,
    achievements: ["Yearbook Cover Photo", "Gallery Feature"],
  }
];

export const EVENTS = [
  {
    id: "e1",
    title: "Spring Hackathon",
    clubId: "coding",
    date: new Date(new Date().setDate(new Date().getDate() + 5)),
    location: "Computer Lab 3",
    type: "Competition",
  },
  {
    id: "e2",
    title: "Smash Bros Tournament",
    clubId: "esports",
    date: new Date(new Date().setDate(new Date().getDate() + 2)),
    location: "Student Lounge",
    type: "Game",
  },
  {
    id: "e3",
    title: "Digital Art Workshop",
    clubId: "art",
    date: new Date(new Date().setDate(new Date().getDate() + 7)),
    location: "Art Room A",
    type: "Workshop",
  },
  {
    id: "e4",
    title: "Mock Trial Prep",
    clubId: "debate",
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    location: "Room 204",
    type: "Meeting",
  },
  {
    id: "e5",
    title: "Beat Making Session",
    clubId: "music",
    date: new Date(new Date().setDate(new Date().getDate() + 10)),
    location: "Music Room",
    type: "Workshop",
  }
];

export const SHOWCASES = [
  {
    id: "s1",
    title: "School App v2.0 Launch",
    clubId: "coding",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800",
    likes: 124,
  },
  {
    id: "s2",
    title: "Abstract Emotions Gallery",
    clubId: "art",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
    likes: 89,
  },
  {
    id: "s3",
    title: "Championship Winning Moment",
    clubId: "esports",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
    likes: 256,
  }
];
