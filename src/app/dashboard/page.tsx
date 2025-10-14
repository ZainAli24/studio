'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  MessageSquare,
  Siren,
  Pill,
  Calendar,
  FileText,
  Upload,
  Bot,
  User,
  Heart,
  HeartPulse,
  Settings,
  LogOut,
  ChevronRight,
  Plus,
  Bell,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { useFirebase } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';


// Main Dashboard Component
export default function DashboardPage() {
  const { user, isUserLoading } = useFirebase();
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-PK', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-PK', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  if (isUserLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="relative pb-24">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="font-headline text-3xl md:text-4xl">
          Assalam-o-Alaikum, {user?.displayName?.split(' ')[0] || 'User'}!
        </h1>
        <p className="text-muted-foreground mt-1">
          {formatDate(currentTime)} | {formatTime(currentTime)}
        </p>
        <p className="mt-2 text-primary flex items-center gap-2">
            <Bot size={18}/>
            <span className="font-medium">AI says:</span> "Aap aaj bohot acha kar rahe hain! 💚"
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (or full width on mobile) */}
        <div className="lg:col-span-2 space-y-6">
          <QuickActions />
          <TodaysSchedule />
          <RecentDocuments />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-1 space-y-6">
          <MedicationAdherence />
          <HealthInsights />
          <EmergencyContacts />
        </div>
      </div>
      
       {/* Mobile Bottom Navigation Placeholder */}
       <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-2 flex justify-around md:hidden z-50">
        <Button variant="ghost" className="flex flex-col h-auto items-center gap-1 text-primary">
          <HeartPulse size={24} />
          <span className="text-xs">Dashboard</span>
        </Button>
         <Link href="/dashboard/documents" passHref>
            <Button variant="ghost" className="flex flex-col h-auto items-center gap-1">
              <FileText size={24} />
              <span className="text-xs">Documents</span>
            </Button>
        </Link>
         <Link href="/dashboard/chat" passHref>
            <Button variant="ghost" className="flex flex-col h-auto items-center gap-1">
              <MessageSquare size={24} />
              <span className="text-xs">Chat</span>
            </Button>
        </Link>
        <Link href="/dashboard/profile" passHref>
            <Button variant="ghost" className="flex flex-col h-auto items-center gap-1">
              <User size={24} />
              <span className="text-xs">Profile</span>
            </Button>
        </Link>
      </div>

      <EmergencyButton />
    </div>
  );
}

// Widget Components
const QuickActions = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    <ActionCard href="/dashboard/documents" title="Upload Document" description="AI extracts info" icon={Upload} color="blue" />
    <ActionCard href="/dashboard/medications" title="Add Medication" description="Set reminders" icon={Pill} color="green" />
    <ActionCard href="/dashboard/appointments" title="Schedule" description="Manage visits" icon={Calendar} color="purple" />
    <ActionCard href="/dashboard/chat" title="Chat with AI" description="Get support" icon={MessageSquare} color="orange" />
  </div>
);

const ActionCard = ({ href, title, description, icon: Icon, color }: { href: string, title: string, description: string, icon: React.ElementType, color: string }) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500/10 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
    green: 'bg-green-500/10 text-green-600 dark:bg-green-900/50 dark:text-green-400',
    purple: 'bg-purple-500/10 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400',
    orange: 'bg-orange-500/10 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400',
  }
  
  return (
    <Link href={href} passHref>
      <Card className="text-center items-center flex flex-col p-4 transition-all hover:scale-105 hover:shadow-md h-full">
        <div className={`flex items-center justify-center h-12 w-12 rounded-full ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
        <h3 className="font-headline font-semibold mt-3">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </Card>
    </Link>
  )
}

const TodaysSchedule = () => (
  <Card>
    <CardHeader>
      <CardTitle className="font-headline">Today's Schedule</CardTitle>
      <CardDescription>Aap ka aaj ka plan.</CardDescription>
    </CardHeader>
    <CardContent>
       <ul className="space-y-4">
        <li className="flex items-center gap-4">
          <Checkbox id="med1" />
          <div className="flex-1">
            <label htmlFor="med1" className="font-medium">Concor 5mg</label>
            <p className="text-sm text-muted-foreground">9:00 AM - After breakfast</p>
          </div>
          <Badge variant="outline">Medication</Badge>
        </li>
        <li className="flex items-center gap-4">
          <div className="w-4 h-4 ml-1 mr-0.5 flex-shrink-0"> <Calendar size={16} className="text-muted-foreground" /></div>
          <div className="flex-1">
            <p className="font-medium">Appointment with Dr. Ahmed</p>
            <p className="text-sm text-muted-foreground">11:00 AM - Starts in 2 hours</p>
          </div>
          <Badge variant="default" className="bg-purple-500/80">Appointment</Badge>
        </li>
         <li className="flex items-center gap-4">
          <Checkbox id="med2" checked/>
          <div className="flex-1">
            <label htmlFor="med2" className="font-medium line-through text-muted-foreground">Glucophage 500mg</label>
            <p className="text-sm text-muted-foreground line-through">2:00 PM - After lunch</p>
          </div>
          <Badge variant="secondary">Taken</Badge>
        </li>
      </ul>
    </CardContent>
  </Card>
);

const RecentDocuments = () => (
   <Card>
    <CardHeader className="flex-row items-center justify-between">
      <div>
        <CardTitle className="font-headline">Recent Documents</CardTitle>
        <CardDescription>Your latest uploads.</CardDescription>
      </div>
      <Link href="/dashboard/documents" passHref>
        <Button variant="ghost" size="sm">
          View All <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </Link>
    </CardHeader>
    <CardContent>
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>
              <p className="font-medium">prescription_dr_ahmed.pdf</p>
              <p className="text-xs text-muted-foreground">Uploaded: 1 day ago</p>
            </TableCell>
            <TableCell className="text-right">
              <Badge variant="default" className="bg-green-500/80">Completed</Badge>
            </TableCell>
          </TableRow>
           <TableRow>
            <TableCell>
              <p className="font-medium">blood_report_jan_2024.jpg</p>
              <p className="text-xs text-muted-foreground">Uploaded: 3 days ago</p>
            </TableCell>
            <TableCell className="text-right">
              <Badge variant="secondary">Completed</Badge>
            </TableCell>
          </TableRow>
           <TableRow>
            <TableCell>
              <p className="font-medium">xray_chest.png</p>
              <p className="text-xs text-muted-foreground">Uploaded: 5 days ago</p>
            </TableCell>
             <TableCell className="text-right">
              <Badge variant="destructive">Failed</Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

const MedicationAdherence = () => (
  <Card>
    <CardHeader>
      <CardTitle className="font-headline">Medication Adherence</CardTitle>
       <CardDescription>Your weekly progress.</CardDescription>
    </CardHeader>
    <CardContent>
        <div className="flex justify-between items-baseline mb-2">
            <p className="text-2xl font-bold">95%</p>
            <p className="text-sm font-medium text-green-500">5 day streak 🔥</p>
        </div>
        <Progress value={95} className="h-2 mb-4" />
        <div className="flex justify-between text-xs text-muted-foreground">
            <span>This Week</span>
            <span>Goal: 90%</span>
        </div>
    </CardContent>
  </Card>
)

const HealthInsights = () => (
  <Card>
    <CardHeader>
      <CardTitle className="font-headline flex items-center gap-2"><Bot/> AI Health Insights</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
       <p className="text-sm">Your blood pressure seems stable. Keep up the great work with your morning walks!</p>
       <div className="flex items-start gap-3 bg-amber-500/10 p-3 rounded-lg text-amber-700 dark:text-amber-400">
        <Bell size={20} className="mt-0.5 flex-shrink-0"/>
        <p className="text-sm font-medium">You need to refill your Concor 5mg prescription in 3 days.</p>
       </div>
    </CardContent>
    <CardFooter>
      <Button variant="outline" className="w-full">View Detailed Report</Button>
    </CardFooter>
  </Card>
)

const EmergencyContacts = () => (
  <Card>
    <CardHeader className="flex-row items-center justify-between">
      <div>
        <CardTitle className="font-headline">Emergency Contacts</CardTitle>
         <CardDescription>Your SOS list.</CardDescription>
      </div>
       <Button variant="outline" size="icon" className="h-8 w-8">
        <Plus className="h-4 w-4" />
      </Button>
    </CardHeader>
    <CardContent>
      <ul className="space-y-3">
        <li className="flex items-center justify-between">
          <div>
            <p className="font-medium">Ahmed Khan</p>
            <p className="text-sm text-muted-foreground">Son</p>
          </div>
          <Button variant="ghost" size="sm">Test</Button>
        </li>
         <li className="flex items-center justify-between">
          <div>
            <p className="font-medium">Fatima Khan</p>
            <p className="text-sm text-muted-foreground">Daughter</p>
          </div>
          <Button variant="ghost" size="sm">Test</Button>
        </li>
      </ul>
      <p className="text-xs text-muted-foreground mt-4">Last alert sent: 2 weeks ago</p>
    </CardContent>
  </Card>
);

const EmergencyButton = () => {
  const { user } = useFirebase();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [countdown, setCountdown] = React.useState(5);
  const [isSending, setIsSending] = React.useState(false);

  const triggerAlert = async () => {
    if (!user) return;
    setIsSending(true);

    try {
      const response = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          triggeredBy: 'manual_button',
          // TODO: Add location data if available
          location: null 
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to send alert.');
      }

      toast({
        title: "✅ Alert Sent!",
        description: `${data.contactsNotified} contacts have been notified. Help is on the way.`,
      });

    } catch (error: any) {
      toast({
        title: "❌ Alert Failed",
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
      setIsOpen(false);
    }
  };

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && countdown > 0 && !isSending) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (isOpen && countdown === 0 && !isSending) {
      triggerAlert();
    }
    return () => clearTimeout(timer);
  }, [isOpen, countdown, isSending]);

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setCountdown(5);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="icon" className="fixed bottom-6 right-6 md:bottom-10 md:right-10 h-16 w-16 rounded-full shadow-2xl animate-pulse z-[9999]">
          <Siren className="h-8 w-8" />
          <span className="sr-only">Emergency SOS</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="text-destructive"/> Family ko alert bhejein?</AlertDialogTitle>
          <AlertDialogDescription>
            This will immediately send an alert to your family. An alert will be sent automatically in...
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="text-center text-6xl font-bold text-destructive my-4">
          {isSending ? <Skeleton className="h-20 w-20 rounded-full mx-auto" /> : countdown}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setIsOpen(false)} disabled={isSending}>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            className="bg-destructive hover:bg-destructive/90"
            onClick={triggerAlert}
            disabled={isSending}
          >
            {isSending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : "Send Now"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};


const DashboardSkeleton = () => (
  <div className="space-y-8">
    {/* Welcome Skeleton */}
    <div className="space-y-2">
      <Skeleton className="h-10 w-3/5" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-5 w-2/5" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Quick Actions Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        {/* Schedule Skeleton */}
        <Skeleton className="h-64" />
        {/* Documents Skeleton */}
        <Skeleton className="h-72" />
      </div>

      <div className="lg:col-span-1 space-y-6">
        {/* Adherence Skeleton */}
        <Skeleton className="h-40" />
        {/* Insights Skeleton */}
        <Skeleton className="h-48" />
        {/* Contacts Skeleton */}
        <Skeleton className="h-48" />
      </div>
    </div>
  </div>
);
