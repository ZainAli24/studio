
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle } from 'lucide-react';
import { placeholderAppointments } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parse, format } from 'date-fns';

export default function AppointmentsPage() {
  const today = new Date();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-headline">Appointment Management</CardTitle>
          <CardDescription>
            Keep track of all your doctor appointments.
          </CardDescription>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" />
              Add Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Add New Appointment</DialogTitle>
              <DialogDescription>
                Fill in the details of your new appointment below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="doctor" className="text-right">
                  Doctor
                </Label>
                <Input id="doctor" placeholder="e.g., Dr. Ahmed Khan" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="speciality" className="text-right">
                  Speciality
                </Label>
                <Input id="speciality" placeholder="e.g., Cardiologist" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">
                  Date
                </Label>
                <Input id="date" type="date" className="col-span-3" />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">
                  Time
                </Label>
                <Input id="time" type="time" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">
                  Location
                </Label>
                <Input id="location" placeholder="e.g., Hospital Name or 'Online'" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save Appointment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Doctor</TableHead>
              <TableHead>Speciality</TableHead>
              <TableHead>Date &amp; Time</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {placeholderAppointments.map((apt) => {
              const aptDate = parse(apt.date, 'yyyy-MM-dd', new Date());
              const aptTime = parse(apt.time, 'h:mm a', new Date());
              const aptDateTime = new Date(
                aptDate.getFullYear(),
                aptDate.getMonth(),
                aptDate.getDate(),
                aptTime.getHours(),
                aptTime.getMinutes()
              );
              const isPast = aptDateTime < today;
              
              return (
                <TableRow key={apt.id}>
                  <TableCell className="font-medium">{apt.doctor}</TableCell>
                  <TableCell>{apt.speciality}</TableCell>
                  <TableCell>
                    {format(aptDateTime, 'MMMM d, yyyy')} at {format(aptDateTime, 'h:mm a')}
                  </TableCell>
                  <TableCell>{apt.location}</TableCell>
                  <TableCell>
                    <Badge variant={isPast ? 'secondary' : 'default'} className={isPast ? '' : 'bg-green-500/80 text-white'}>
                      {isPast ? 'Completed' : 'Upcoming'}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
