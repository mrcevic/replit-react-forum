import { Link, useLocation } from "wouter";
import { MessageSquare, Home, PenSquare, Hash, BookOpen, ShieldAlert } from "lucide-react";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const isAdmin = location.startsWith('/admin');

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/threads", label: "All Discussions", icon: BookOpen },
  ];

  return (
    <div className="flex min-h-screen bg-background flex-col md:flex-row">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-sidebar-border flex-shrink-0 sticky top-0 md:h-screen md:overflow-y-auto bg-sidebar">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3 mb-8 hover:opacity-80 transition-opacity text-sidebar-foreground">
            <div className="p-2 rounded-lg bg-sidebar-primary/20">
              <MessageSquare className="w-6 h-6 text-sidebar-primary" />
            </div>
            <span className="text-xl font-semibold tracking-tight">The Porch</span>
          </Link>

          <nav className="space-y-1.5 mb-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href ? "secondary" : "ghost"}
                  className={`w-full justify-start text-base h-11 ${
                    location === item.href 
                      ? "bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/80 font-medium"
                      : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                  }`}
                >
                  <item.icon className="mr-3 w-5 h-5" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-sidebar-border">
            <Link href="/new-thread">
              <Button className="w-full h-12 text-base font-medium shadow-sm hover:shadow-md transition-all bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
                <PenSquare className="mr-2 w-5 h-5" />
                Start a Topic
              </Button>
            </Link>
          </div>

          <div className="mt-8 pt-4 border-t border-sidebar-border">
            <Link href="/admin">
              <Button
                variant={isAdmin ? "secondary" : "ghost"}
                className={`w-full justify-start text-base h-11 ${
                  isAdmin 
                    ? "bg-primary text-primary-foreground font-medium" 
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <ShieldAlert className="mr-3 w-5 h-5" />
                Admin Panel
              </Button>
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-background">
        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto w-full p-4 md:p-8 lg:p-12">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}