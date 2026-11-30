
import { Construction } from "lucide-react";

export default function PlaceholderPage({
  title,
  description,
}) {
  return (
    <div className="flex min-h-[450px] flex-col items-center justify-center rounded-xl border border-border bg-white px-6 text-center">

      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-primary">
        <Construction size={30} />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-secondary-text">
        {description ||
          "This module will be implemented in the next HireFlow development phase."}
      </p>

      <span className="mt-5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
        Coming in Step 9
      </span>
    </div>
  );
}
