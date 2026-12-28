export type GuideStep = {
  id: string;
  question: string;
  tip: string;
  example?: { vague: string; specific: string };
  starters: string[];
};

/** The writing guide: one question at a time, in the order the answers will read as a letter. */
export function guideFor(name: string): GuideStep[] {
  return [
    {
      id: "reason",
      question: `Why are you writing to ${name}?`,
      tip: "One sentence is enough. You don’t need an occasion.",
      starters: ["I’m writing because ", "I’ve been meaning to tell you ", "I thought of you today, and "],
    },
    {
      id: "moment",
      question: `Think of one moment with ${name}. What happened?`,
      tip: "Small moments work best. Say where you were, and what they said or did.",
      example: {
        vague: "You were always there for me.",
        specific: "The night my car broke down, you drove an hour to get me, in your slippers.",
      },
      starters: ["I still think about the time ", "Do you remember when "],
    },
    {
      id: "quality",
      question: `What does that say about ${name}?`,
      tip: "Name one quality, and something they do that shows it.",
      example: {
        vague: "You’re so kind.",
        specific: "You notice who hasn’t spoken yet, and you ask them a question.",
      },
      starters: ["What I admire in you is ", "You have a way of "],
    },
    {
      id: "change",
      question: `What is different in your life because of ${name}?`,
      tip: "A habit, a choice, or something you now believe about yourself.",
      example: { vague: "You changed my life.", specific: "Because of you, I call my sister every Sunday." },
      starters: ["Because of you, I ", "Without you, I’d never have "],
    },
    {
      id: "untold",
      question: `What have you never told ${name}?`,
      tip: "Skip this one if nothing comes to mind.",
      starters: ["I’ve never said this out loud: ", "You probably don’t know this, but "],
    },
    {
      id: "ending",
      question: "How do you want to finish?",
      tip: "Thank them for one thing, or say what you hope they remember.",
      starters: ["Thank you for ", "I hope you know that ", "If you remember one thing, let it be "],
    },
  ];
}

/** Turns the answers into a letter, leaving out skipped questions and starters nobody finished. */
export function assemble(steps: GuideStep[], answers: Record<string, string>) {
  return steps
    .map((s) => ({ text: (answers[s.id] ?? "").trim(), starters: s.starters.map((x) => x.trim()) }))
    .filter((a) => a.text && !a.starters.includes(a.text))
    .map((a) => a.text)
    .join("\n\n");
}
