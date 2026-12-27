export type Prompt = { id: string; question: string; starter: string };

/** The guided questions, worded for the person the eulogy is about. */
export function promptsFor(name: string): Prompt[] {
  return [
    {
      id: "moment",
      question: `What is a moment with ${name} you still think about?`,
      starter: "I still think about the time ",
    },
    {
      id: "taught",
      question: `What did ${name} teach you, perhaps without knowing it?`,
      starter: "You probably don’t know this, but you taught me ",
    },
    {
      id: "different",
      question: `What is different in your life because of ${name}?`,
      starter: "Because of you, I ",
    },
    {
      id: "untold",
      question: `What have you never told ${name}?`,
      starter: "I’ve never said this out loud: ",
    },
    {
      id: "free",
      question: "Or say it your own way",
      starter: "",
    },
  ];
}
