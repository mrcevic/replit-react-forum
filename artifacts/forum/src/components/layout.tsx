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
    <div className={`flex min-h-screen bg-background flex-col md:flex-row ${isAdmin ? 'admin-theme' : ''}`}>
      <aside className={`w-full md:w-64 border-b md:border-b-0 md:border-r border-border flex-shrink-0 sticky top-0 md:h-screen md:overflow-y-auto ${isAdmin ? 'bg-zinc-950 text-zinc-50 border-zinc-800' : 'bg-sidebar'}`}>
        <div className="p-6">
          <Link href="/" className={`flex items-center gap-3 mb-8 hover:opacity-80 transition-opacity ${isAdmin ? 'text-zinc-50' : 'text-primary'}`}>
            <div className={`p-2 rounded-xl ${isAdmin ? 'bg-zinc-800 text-zinc-50' : 'bg-primary/10'}`}>
              <MessageSquare className="w-6 h-6" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight">The Porch</span>
          </Link>

          <nav className="space-y-1.5 mb-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href ? "secondary" : "ghost"}
                  className={`w-full justify-start text-base h-11 ${
                    location === item.href 
                      ? (isAdmin ? "bg-zinc-800 text-zinc-50 hover:bg-zinc-800/80 font-medium" : "bg-primary/10 text-primary hover:bg-primary/15 font-medium")
                      : (isAdmin ? "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900" : "text-muted-foreground hover:text-foreground")
                  }`}
                >
                  <item.icon className="mr-3 w-5 h-5" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          <div className={`pt-4 border-t ${isAdmin ? 'border-zinc-800' : 'border-border'}`}>
            <Link href="/new-thread">
              <Button className={`w-full h-12 text-base font-medium shadow-sm hover:shadow-md transition-all ${isAdmin ? 'bg-zinc-50 text-zinc-900 hover:bg-zinc-200' : ''}`}>
                <PenSquare className="mr-2 w-5 h-5" />
                Start a Topic
              </Button>
            </Link>
          </div>

          <div className={`mt-8 pt-4 border-t ${isAdmin ? 'border-zinc-800' : 'border-border'}`}>
            <Link href="/admin">
              <Button
                variant={isAdmin ? "secondary" : "ghost"}
                className={`w-full justify-start text-base h-11 ${
                  isAdmin 
                    ? "bg-indigo-600 text-white hover:bg-indigo-700 font-medium" 
                    : "text-muted-foreground hover:text-foreground hover:bg-indigo-50 hover:text-indigo-600"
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