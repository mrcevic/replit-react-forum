import { ScrollArea } from "./ui/scroll-area";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <ScrollArea className="h-full">
        <div className="max-w-5xl mx-auto w-full p-4 md:p-8 lg:p-12">
          {children}
        </div>
      </ScrollArea>
    </div>
  );
}
