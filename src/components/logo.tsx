import { HeartPulse } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <HeartPulse className="h-6 w-6 text-primary" />
      <h1 className="font-headline text-xl font-bold tracking-wider text-foreground/90">
        LifeLine
      </h1>
    </Link>
  );
}
