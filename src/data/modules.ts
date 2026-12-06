import type { LearningModule } from "@/types/module";

// Mock learning path. Real lesson content comes later.
export const modules: LearningModule[] = [
  {
    id: "essentials",
    number: "01",
    title: "The essentials",
    description: "Greetings, names & everyday words",
    tagline: "Your first words. Your first connections.",
    completedLessons: 2,
    lessons: [
      { id: "hello-world", title: "Hello, world!", subtitle: "Greetings & goodbyes" },
      { id: "nice-to-meet-you", title: "Nice to meet you", subtitle: "Names & introductions" },
      { id: "lets-talk", title: "Let’s talk", subtitle: "Your first conversation" },
      { id: "everyday-phrases", title: "Everyday phrases", subtitle: "Please, thanks & more" },
      { id: "put-it-together", title: "Put it together", subtitle: "Module review" },
    ],
  },
  {
    id: "out-in-the-world",
    number: "02",
    title: "Out in the world",
    description: "Cafés, directions & new places",
    tagline: "Step outside and start exploring.",
    completedLessons: 0,
    lessons: [
      { id: "at-the-cafe", title: "At the café", subtitle: "Ordering food & drinks" },
      { id: "which-way", title: "Which way?", subtitle: "Asking for directions" },
      { id: "around-town", title: "Around town", subtitle: "Shops & places" },
      { id: "how-much", title: "How much is it?", subtitle: "Numbers & prices" },
      { id: "out-and-about", title: "Out and about", subtitle: "Module review" },
    ],
  },
  {
    id: "daily-life",
    number: "03",
    title: "Daily life",
    description: "Routines, home & hobbies",
    tagline: "Talk about the moments that fill your day.",
    completedLessons: 0,
    lessons: [
      { id: "my-morning", title: "My morning", subtitle: "Daily routines" },
      { id: "at-home", title: "At home", subtitle: "Rooms & things" },
      { id: "free-time", title: "Free time", subtitle: "Hobbies & interests" },
      { id: "my-people", title: "My people", subtitle: "Family & friends" },
      { id: "a-day-in-my-life", title: "A day in my life", subtitle: "Module review" },
    ],
  },
  {
    id: "getting-around",
    number: "04",
    title: "Getting around",
    description: "Transport, tickets & time",
    tagline: "Travel with confidence, wherever you go.",
    completedLessons: 0,
    lessons: [
      { id: "whats-the-time", title: "What’s the time?", subtitle: "Telling time" },
      { id: "tickets-please", title: "Tickets, please", subtitle: "Trains & buses" },
      { id: "taking-a-taxi", title: "Taking a taxi", subtitle: "Getting a ride" },
      { id: "checking-in", title: "Checking in", subtitle: "Hotels & stays" },
      { id: "on-the-move", title: "On the move", subtitle: "Module review" },
    ],
  },
  {
    id: "making-plans",
    number: "05",
    title: "Making plans",
    description: "Days, times & invitations",
    tagline: "Make plans and keep the conversation going.",
    completedLessons: 0,
    lessons: [
      { id: "days-of-the-week", title: "Days of the week", subtitle: "Calendar words" },
      { id: "are-you-free", title: "Are you free?", subtitle: "Inviting & accepting" },
      { id: "the-weather", title: "The weather", subtitle: "Sun, rain & more" },
      { id: "see-you-soon", title: "See you soon", subtitle: "Meeting up" },
      { id: "lets-make-plans", title: "Let’s make plans", subtitle: "Module review" },
    ],
  },
];

// The first module with lessons left. Only this module has a "current" lesson;
// everything after it stays locked.
export const activeModuleId = modules.find(
  (module) => module.completedLessons < module.lessons.length,
)?.id;

// Mock "continue where you left off" lesson.
export const currentLesson = {
  title: "Your first conversations",
  moduleNumber: 1,
  lessonNumber: 3,
  totalLessons: 5,
};
