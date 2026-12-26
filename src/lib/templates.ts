const heading = (text: string) => ({ type: "heading", attrs: { level: 3 }, content: [{ type: "text", text }] });
const blank = { type: "paragraph" };
const doc = (...headings: string[]) => JSON.stringify({ type: "doc", content: headings.flatMap((h) => [heading(h), blank]) });

export const TEMPLATES = [
  { name: "Gratitude", content: doc("Three things I'm grateful for", "Someone who helped me", "Something small that was good") },
  { name: "Daily review", content: doc("What went well", "What was hard", "What I'll do tomorrow") },
  { name: "Untangle a worry", content: doc("What is on my mind", "What I can control", "One small next step") },
  { name: "Year in review", content: doc("A moment I want to keep", "What changed me", "What I hope for next year") },
];

export const PROMPTS = [
  "What made you smile today?",
  "What is taking up space in your head right now?",
  "Describe a moment from this week you don't want to forget.",
  "What would you tell yourself from a year ago?",
  "Who have you been meaning to talk to, and why?",
  "What felt harder than it should have?",
  "What are you looking forward to?",
];

export const promptContent = (prompt: string) => doc(prompt);
