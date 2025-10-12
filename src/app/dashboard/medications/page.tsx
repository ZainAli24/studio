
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
import { placeholderMedications } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function MedicationsPage() {
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return 'default';
      case 'Taken':
        return 'secondary';
      case 'As Needed':
        return 'outline';
      default:
        return 'default';
    }
  };

  const getBadgeClass = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return 'bg-green-500/80 text-white';
      case 'Taken':
        return '';
       case 'As Needed':
        return 'border-yellow-500 text-yellow-600';
      default:
        return '';
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-headline">Medication Reminders</CardTitle>
          <CardDescription>
            A complete list of your medications and their schedules.
          </CardDescription>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" />
              Add Medication
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Add New Medication</DialogTitle>
              <DialogDescription>
                Fill in the details of your new medication below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input id="name" placeholder="e.g., Concor 5mg" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="dosage" className="text-right">
                  Dosage
                </Label>
                <Input id="dosage" placeholder="e.g., 1 tablet" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="schedule" className="text-right">
                  Schedule
                </Label>
                <Input id="schedule" placeholder="e.g., Daily, after breakfast" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save Medication</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medication</TableHead>
              <TableHead>Dosage</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {placeholderMedications.map((med) => (
              <TableRow key={med.id}>
                <TableCell className="font-medium">{med.name}</TableCell>
                <TableCell>{med.dosage}</TableCell>
                <TableCell>{med.schedule}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(med.status)} className={getBadgeClass(med.status)}>
                    {med.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
