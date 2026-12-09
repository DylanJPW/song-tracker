import { BackLink } from "@/components/navigation/BackLink";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
}

export function Header({ title, showBackButton = false }: HeaderProps) {
  return (
    <header className="w-full py-4 md:hidden">
      <div className="grid min-h-10 grid-cols-[1fr_auto_1fr] items-center">
        <div className="justify-self-start">
          {showBackButton && <BackLink />}
        </div>
        <h1 className="flex items-baseline gap-x-2 text-lg font-bold">
          {title}
        </h1>
      </div>
    </header>
  );
}
