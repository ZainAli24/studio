'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  HeartPulse,
  FileText,
  Clock,
  Siren,
  MessageSquare,
  Sparkles,
  Loader2,
  Github,
  Pill,
  Heart,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils';
import {
  useFirebase,
} from '@/firebase';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const featureCards = [
  {
    icon: (
      <div className="relative">
        <FileText className="h-8 w-8" />
        <Sparkles className="absolute -top-2 -right-2 h-4 w-4 text-primary" />
      </div>
    ),
    title: 'Smart Medical Records',
    description: 'Upload prescriptions, AI extracts medicines automatically.',
  },
  {
    icon: (
      <div className="relative">
        <Pill className="h-8 w-8" />
        <Clock className="absolute -top-1 -right-1 h-4 w-4 text-primary" />
      </div>
    ),
    title: 'Never Miss Medicine',
    description: 'Timely reminders for all your medications.',
  },
  {
    icon: <Siren className="h-8 w-8" />,
    title: 'Emergency SOS',
    description: 'One-tap alert to notify your family instantly.',
  },
  {
    icon: (
        <div className="relative">
            <MessageSquare className="h-8 w-8" />
            <Heart className="absolute -top-1 -right-1 h-4 w-4 text-primary fill-primary" />
        </div>
    ),
    title: 'AI Health Companion',
    description: 'Chat with an empathetic AI for emotional support.',
  },
];

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const router = useRouter();
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const { toast } = useToast();

  const createUserProfile = async (firebaseUser: User) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', firebaseUser.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      // User is new, create a profile document
      try {
        await setDoc(userRef, {
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Error creating user profile:", error);
        toast({
          variant: 'destructive',
          title: 'Profile Creation Failed',
          description: 'Could not save your profile information. Please try again.',
        });
      }
    }
  };


  useEffect(() => {
    if (!isUserLoading) {
      if (user) {
        router.push('/dashboard');
      } else {
        // Check for redirect result when component mounts
        getRedirectResult(auth).then((result) => {
          if (result && result.user) {
            // This is the sign-in result.
             createUserProfile(result.user).then(() => {
                toast({
                title: 'Signed in successfully!',
                description: "Redirecting you to the dashboard...",
                });
                router.push('/dashboard');
             });
          } else {
             // Not a redirect, safe to show page
            setIsLoading(false);
          }
        }).catch(error => {
          console.error('Google Sign-In Error:', error);
          toast({
            variant: 'destructive',
            title: 'Uh oh! Something went wrong.',
            description: 'Could not sign in with Google. Please try again.',
          });
          setIsLoading(false); // Show page even on error
          setIsSigningIn(false);
        });
      }
    }
  }, [user, isUserLoading, router, auth, toast, firestore]);

  const handleSignIn = async () => {
    if (!auth) return;
    setIsSigningIn(true);
    const provider = new GoogleAuthProvider();
    // We don't need a try/catch here because errors will be caught by getRedirectResult
    await signInWithRedirect(auth, provider);
  };
  
  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="absolute inset-0 -z-10 h-full w-full bg-white [background:radial-gradient(125%_125%_at_50%_10%,#fff_40%,#90CAF9_100%)] dark:[background:radial-gradient(125%_125%_at_50%_10%,#020817_40%,#207_90%_54%_100%)]"></div>
       <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
            <div className="mr-4 hidden md:flex">
                <Logo />
            </div>
            <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                <nav className="flex items-center">
                    <Button variant="ghost" size="icon" asChild>
                      <a href="https://github.com/Firebase/genkit-nextjs-shadcn-starter" target="_blank" rel="noopener noreferrer" aria-label="GitHub Repository">
                        <Github className="h-5 w-5" />
                      </a>
                    </Button>
                </nav>
            </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container relative flex flex-col items-center justify-center py-16 text-center md:py-24 lg:py-32">
          <HeartPulse className="absolute top-16 left-1/2 -translate-x-1/2 h-24 w-24 animate-pulse text-primary/10 -z-10" />
          <h1 className="font-headline text-4xl font-bold tracking-tighter text-primary-foreground sm:text-5xl md:text-6xl lg:text-7xl [text-shadow:_0_2px_10px_hsl(var(--primary)/20%)]">
            LifeLine - <span className="text-primary">Aap Ki Sehat Ka Saathi</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[750px] text-muted-foreground sm:text-lg md:text-xl">
            An AI-powered health companion for senior citizens and patients in Pakistan, providing support and peace of mind.
          </p>
          <div className="mt-10">
            <Button size="lg" onClick={handleSignIn} disabled={isSigningIn} className="h-12 px-8 text-base font-bold shadow-lg transition-transform hover:scale-105">
              {isSigningIn ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <svg className="mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.021,35.596,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path></svg>
              )}
              Sign In with Google
            </Button>
             <p className="font-body mt-4 text-sm text-muted-foreground" style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }}>گوگل سے سائن ان کریں</p>
          </div>
        </section>

        <section className="container py-16 md:py-24 lg:py-32">
            <div className="mx-auto grid justify-center gap-8 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-4">
                {featureCards.map((feature, i) => (
                <div key={i} className="relative overflow-hidden rounded-lg border bg-background p-6 shadow-lg transition-transform hover:scale-105">
                    <div className="flex h-[80px] w-[80px] items-center justify-center rounded-full bg-primary/10 text-primary">
                    {feature.icon}
                    </div>
                    <div className="mt-6 space-y-2">
                    <h3 className="font-headline text-xl font-bold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                </div>
                ))}
            </div>
        </section>

         <section className="container py-16 text-center">
          <h3 className="font-headline text-2xl font-semibold tracking-tight">Trusted by Pakistani Families</h3>
          <p className="mt-2 text-muted-foreground">"LifeLine has been a blessing for my elderly parents. The reminders and AI chat give us all peace of mind." <br/>- A. Khan, Lahore</p>
        </section>

      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
            <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} LifeLine Pakistan. Built with <a href="https://firebase.google.com" target='_blank' rel="noreferrer" className="font-medium underline underline-offset-4">Firebase</a> and <a href="https://deepmind.google/technologies/gemini/" target='_blank' rel="noreferrer" className="font-medium underline underline-offset-4">Gemini AI</a>.
            </p>
        </div>
      </footer>
    </div>
  );
}

    