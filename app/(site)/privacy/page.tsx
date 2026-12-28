import type { Metadata } from "next";

export const metadata: Metadata = { title: "How your words are kept private" };

const sections = [
  ["Who can see a eulogy", "Every eulogy has two private links. The invitation link lets people add a message, but not read anyone else’s. The gift link shows the finished eulogy, and only works once the organiser gives it. Anyone who has a link can use it, so share each one only with the people it’s meant for."],
  ["What the organiser sees", "The organiser reads every message and chooses which ones to include. If you change your message later, it goes back to the organiser before anyone else sees the new version."],
  ["Search engines", "Eulogies, invitations and messages ask search engines not to list them. There is no public directory."],
  ["Changing your mind", "After you send a message you get your own private link to edit or delete it. An organiser can delete a whole eulogy, which removes its messages, photos and recordings from the site."],
  ["Deleting your account", "Sign in, open Account and choose Delete my account. That removes your name and email address along with every eulogy you organise, including everything people sent for them."],
  ["What we store", "For organisers: the name and email address that Google or Facebook shares when you sign in. We never see your password and never post for you. For contributors: only what they type, record or attach."],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl leading-tight">How your words are kept private</h1>
      {sections.map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-1.5">{body}</p>
        </section>
      ))}
    </div>
  );
}
