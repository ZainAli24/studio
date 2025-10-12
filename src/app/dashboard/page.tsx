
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
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { placeholderMedications, placeholderAppointments } from '@/lib/placeholder-data';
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
} from "@/components/ui/alert-dialog"

export default function DashboardPage() {
  const upcomingMedication = placeholderMedications.find(
    (m) => m.status === 'Upcoming'
  );
  const nextAppointment = placeholderAppointments[0];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="grid gap-6 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-headline">
                <Pill className="h-5 w-5 text-green-500" />
                Upcoming Medication
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-headline">
                {upcomingMedication?.name || 'All caught up!'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {upcomingMedication
                  ? `${upcomingMedication.dosage} - ${upcomingMedication.schedule}`
                  : "You have no upcoming medications."}
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/dashboard/medications" className="w-full">
                <Button variant="outline" className="w-full">
                  View All Medications
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-headline">
                <Calendar className="h-5 w-5 text-blue-500" />
                Next Appointment
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-headline">
                {nextAppointment.doctor}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {new Date(nextAppointment.date).toLocaleDateString('en-PK', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="h-4 w-4" /> {nextAppointment.time}
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/dashboard/appointments" className="w-full">
                <Button variant="outline" className="w-full">
                  View All Appointments
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="font-headline">Recent Activity</CardTitle>
            <CardDescription>
              A summary of your recent health activities.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Medication Taken</div>
                    <div className="text-sm text-muted-foreground">
                      Disprin
                    </div>
                  </TableCell>
                  <TableCell className="text-right">Today, 8:00 AM</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Document Uploaded</div>
                    <div className="text-sm text-muted-foreground">
                      prescription_dr_ahmed.pdf
                    </div>
                  </TableCell>
                  <TableCell className="text-right">Yesterday</TableCell>
                </TableRow>
                 <TableRow>
                  <TableCell>
                    <div className="font-medium">Chat Session</div>
                    <div className="text-sm text-muted-foreground">
                      Talked to AI Companion
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2 days ago</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1 flex flex-col gap-6">
        <Card className="flex-grow flex flex-col bg-accent text-accent-foreground">
          <CardHeader>
            <CardTitle className="font-headline">AI Health Companion</CardTitle>
            <CardDescription className="text-accent-foreground/80">
              Feeling lonely or have a question? I'm here to listen.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center justify-center text-center">
            <MessageSquare className="h-16 w-16 mb-4 text-accent-foreground/50" />
            <p className="mb-4">
              Your personal AI assistant for emotional support and health queries.
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/dashboard/chat" className="w-full">
              <Button variant="secondary" className="w-full text-accent-foreground bg-white/20 hover:bg-white/30">
                Start Chatting
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="lg" className="w-full h-24 text-xl font-bold shadow-lg">
              <Siren className="mr-3 h-8 w-8" />
              Emergency SOS
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Emergency Alert</AlertDialogTitle>
              <AlertDialogDescription>
                This will immediately send an alert with your location to your registered family members. Are you sure you want to proceed?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive hover:bg-destructive/90">Send Alert</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
