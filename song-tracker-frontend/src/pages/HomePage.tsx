import { useSuspenseQuery } from "@tanstack/react-query";
import { currentUser } from "@/api/authentication";
import { getDashboardUserSongs } from "@/api/userSongs";
import { Section } from "@/components/dashboard/Section";
import { TileSection } from "@/components/dashboard/TileSection";
import { useAuth } from "@/context/AuthContext";
import { LandingPage } from "@/pages/LandingPage";

export function HomePage() {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <LandingPage />;
  }

  return <Dashboard />;
}

function Dashboard() {
  const { data: user } = useSuspenseQuery({
    queryFn: currentUser,
    queryKey: ["user"],
  });

  const { data: dashboardData } = useSuspenseQuery({
    queryFn: getDashboardUserSongs,
    queryKey: ["userSongs", "dashboard"],
  });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-y-4 p-4">
      <section aria-labelledby="title">
        <div className="flex flex-col gap-y-2">
          <h1 className="mt-3 text-3xl font-bold" id="title">
            Welcome back, {user.username}
          </h1>
          <p className="text-sm text-muted">
            Track the songs you're learning to play.
          </p>
        </div>
      </section>
      <section aria-label="tiles">
        <TileSection
          practisedInLast30Days={dashboardData.practisedInLast30Days}
          practisedThisMonth={dashboardData.practisedThisMonth}
          songCount={dashboardData.songCount}
        />
      </section>
      <section aria-label="suggestions" className="flex flex-col gap-4">
        <Section
          emptyMessage="You haven't practised anything yet."
          title="Continue learning from where you left off"
          userSong={dashboardData.mostRecentlyPractised}
        />
        <Section
          emptyMessage="You haven't practised anything yet."
          title="It's been a while since you practised this"
          userSong={dashboardData.oldestPractised}
        />
        <Section
          emptyMessage="You haven't added any songs yet."
          title="Try something new"
          userSong={dashboardData.newlyAdded}
        />
      </section>
    </div>
  );
}
