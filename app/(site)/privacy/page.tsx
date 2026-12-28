import type { Metadata } from "next";

export const metadata: Metadata = { title: "How your words are kept private" };

const sections = [
  ["Who can read a letter", "Only you, until you create its private link. After that, anyone who has the link can read it, so send it only to the person it’s for. You can turn the link off at any time."],
  ["If you invite others to add something", "They get a different link, which lets them add a message but not read your letter or anyone else’s. You read each message first and choose whether to include it. If they change it later, it comes back to you before anyone else sees the new version."],
  ["Search engines", "Letters, invitations and messages ask search engines not to list them. There is no public directory."],
  ["Changing your mind", "You can change or delete a letter whenever you like. Deleting it removes its words, photos and recordings from the site. People you invited get their own private link to edit or delete what they added."],
  ["Deleting your account", "Sign in, open Account and choose Delete my account. That removes your name and email address along with every letter you wrote, including everything people added to them."],
  ["What we store", "If you sign in: the name and email address that Google or Facebook shares, and what you write, record or attach. We never see your password and never post for you. If you were invited to add something: only what you type, record or attach."],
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
