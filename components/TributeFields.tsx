import { LIMITS } from "@/lib/limits";
import type { Tribute } from "@/lib/tributes";

export default function TributeFields({ tribute }: { tribute?: Tribute }) {
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">Who is it for?</span>
        <span className="text-base text-plum-soft">Use the name people call them, like Grandma Rose or Coach Ali.</span>
        <input name="recipientName" required maxLength={LIMITS.name} defaultValue={tribute?.recipient_name} className="field" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          What’s the occasion? <span className="font-normal text-plum-soft">(optional)</span>
        </span>
        <input
          name="occasion"
          maxLength={LIMITS.occasion}
          defaultValue={tribute?.occasion}
          placeholder="80th birthday"
          className="field"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          When will you give it? <span className="font-normal text-plum-soft">(optional)</span>
        </span>
        <span className="text-base text-plum-soft">People you invite see this date. Nothing is sent automatically.</span>
        <input name="giveOn" type="date" defaultValue={tribute?.give_on ?? ""} className="field sm:max-w-60" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          Your opening words <span className="font-normal text-plum-soft">(optional)</span>
        </span>
        <span className="text-base text-plum-soft">These come first in the finished eulogy. You can write them later.</span>
        <textarea name="opening" rows={5} maxLength={LIMITS.opening} defaultValue={tribute?.opening} className="field" />
      </label>
    </>
  );
}
