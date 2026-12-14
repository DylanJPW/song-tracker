import { Equaliser } from "@/components/Equaliser";
import { AuthPanel } from "@/components/forms/AuthPanel";
import { Head } from "@/components/Head";
import { staggerStyle } from "@/utils/staggerStyle";

interface Feature {
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    title: "Track your progress",
    description:
      "Move songs through Want to Learn, Learning, and Learned as you work on them.",
  },
  {
    title: "Capture the details",
    description:
      "Save capo position, your own difficulty rating, and tuning for every song.",
  },
  {
    title: "Set goals",
    description:
      "Aim to learn a set number of songs each month or year, and track your progress.",
  },
];

export function LandingPage() {
  return (
    <div className="flex grow flex-col md:flex-row">
      <Head title="SongTracker — Track the songs you're learning on guitar" />

      <div className="flex flex-col justify-center gap-y-4 p-6 sm:p-10 md:w-1/2 md:gap-y-8 md:p-16">
        <div className="motion-safe:animate-fade-in-up">
          <div className="flex flex-row gap-2">
            <h1 className="mt-3 text-3xl font-bold">SongTracker</h1>
            <Equaliser />
          </div>
          <p className="mt-2 hidden text-slate-400 md:block">
            Track every song you're learning to play on guitar.
          </p>
        </div>

        <ul className="flex flex-col gap-y-4 md:gap-y-6">
          {FEATURES.map((feature, index) => (
            <li
              className="motion-safe:animate-fade-in-up"
              key={feature.title}
              style={staggerStyle(index + 1)}
            >
              <div className="-mx-2 rounded-lg px-2 py-1 transition-colors hover:bg-slate-800/50">
                <p className="font-medium">{feature.title}</p>
                <p className="text-sm text-slate-400">{feature.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex grow justify-center bg-slate-900 p-6 sm:p-10 md:w-1/2 md:grow-0 md:items-center md:p-16">
        <div className="w-full md:max-w-md">
          <AuthPanel />
        </div>
      </div>
    </div>
  );
}
