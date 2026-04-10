import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center animate-in fade-in duration-500">
      <div className="text-center space-y-6 max-w-md px-4">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-8">
          <Compass className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-5xl font-semibold text-foreground">Lost your way?</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          It looks like the page you're looking for has been moved or doesn't exist. Let's get you back to the discussion.
        </p>
        <div className="pt-4">
          <Link href="/">
            <Button size="lg" className="shadow-sm">
              Back to Discussions
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
