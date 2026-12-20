import { Navbar } from "@/components/shared/navbar";
import { PublicFooter } from "@/components/shared/footer";
import { cn } from "@/lib/utils";

export function PublicShell({
  children,
  noTopPadding = false,
}: {
  children: React.ReactNode;
  noTopPadding?: boolean;
  hideCornerHud?: boolean;
  hideBottomDock?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground overflow-x-clip">
      <Navbar />
      <main className={cn("flex flex-1 flex-col", !noTopPadding && "pt-4 sm:pt-6")}>
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
