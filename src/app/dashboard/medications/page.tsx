
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Pill, Clock, Edit, Trash, Info } from 'lucide-react';
import { placeholderMedications } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from '@/lib/utils';


export default function MedicationsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline">Medication Reminders</CardTitle>
            <CardDescription>
              A complete list of your medications and their schedules.
            </CardDescription>
          </div>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5" />
                Add Medication
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle className="font-headline">Add New Medication</DialogTitle>
                <DialogDescription>
                  Fill in the details of your new medication below.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {/* Medication Form */}
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input id="name" placeholder="e.g., Concor 5mg" className="col-span-3" />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="dosage-value" className="text-right">
                    Dosage
                  </Label>
                  <Input id="dosage-value" type="number" placeholder="5" className="col-span-1" />
                   <Select>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mg">mg</SelectItem>
                      <SelectItem value="ml">ml</SelectItem>
                      <SelectItem value="tablet">tablet(s)</SelectItem>
                      <SelectItem value="capsule">capsule(s)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Frequency</Label>
                  <div className="col-span-3 grid grid-cols-3 gap-2">
                      <Button variant="outline" size="sm">Once daily</Button>
                      <Button variant="outline" size="sm">Twice daily</Button>
                      <Button variant="outline" size="sm">Custom</Button>
                  </div>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="start-date" className="text-right">
                        Start Date
                    </Label>
                    <Input id="start-date" type="date" className="col-span-3" />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="duration-value" className="text-right">
                    Duration
                  </Label>
                  <Input id="duration-value" type="number" placeholder="30" className="col-span-1" />
                   <Select>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="days">Days</SelectItem>
                      <SelectItem value="weeks">Weeks</SelectItem>
                      <SelectItem value="months">Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="meal-timing" className="text-right">
                        Meal Timing
                    </Label>
                    <Select>
                        <SelectTrigger id="meal-timing" className="col-span-3">
                            <SelectValue placeholder="Select timing" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="before">Before Meal</SelectItem>
                            <SelectItem value="after">After Meal</SelectItem>
                            <SelectItem value="with">With Meal</SelectItem>
                            <SelectItem value="anytime">Anytime</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="instructions" className="text-right mt-2">
                        Instructions
                    </Label>
                    <Textarea id="instructions" placeholder="e.g., Take with a full glass of water." className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => setIsFormOpen(false)}>Save Medication</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {placeholderMedications.map((med) => (
              <MedicationCard key={med.id} medication={med} />
            ))}
          </div>
           {placeholderMedications.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Pill className="mx-auto h-12 w-12" />
                <p className="mt-4">You haven't added any medications yet.</p>
                <Button variant="link" onClick={() => setIsFormOpen(true)}>Add your first one</Button>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}


function MedicationCard({ medication }: { medication: (typeof placeholderMedications)[0] }) {
  const isTaken = medication.status === 'Taken';
  const isUpcoming = medication.status === 'Upcoming';
  const isAsNeeded = medication.status === 'As Needed';
  
  return (
    <Card className={cn("flex flex-col", isUpcoming && "border-green-500/50 shadow-md")}>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline text-xl flex items-center gap-2">
                    <Pill className="h-5 w-5" /> {medication.name}
                </CardTitle>
                <CardDescription>{medication.dosage} | {medication.schedule}</CardDescription>
            </div>
             <Badge variant={isTaken ? 'secondary' : (isUpcoming ? 'default' : 'outline')} className={cn(isUpcoming && 'bg-green-500/80 text-white')}>
                {medication.status}
            </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <Clock className="h-4 w-4"/>
                <span>Next Dose:</span>
            </div>
            <span className="font-semibold text-foreground">in 2h 15m (9:00 PM)</span>
        </div>
        <div>
            <Label className="text-xs font-semibold">Today's Progress</Label>
            <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-2">
                    <Checkbox id={`dose-am-${medication.id}`} checked/>
                    <Label htmlFor={`dose-am-${medication.id}`}>9:00 AM</Label>
                </div>
                 <div className="flex items-center gap-2">
                    <Checkbox id={`dose-pm-${medication.id}`} />
                    <Label htmlFor={`dose-pm-${medication.id}`}>9:00 PM</Label>
                </div>
            </div>
        </div>
        {medication.instructions && (
             <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted p-2 rounded-md">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0"/>
                <span>{medication.instructions}</span>
            </div>
        )}
      </CardContent>
      <CardFooter className="grid grid-cols-3 gap-2">
         <Button className="col-span-3" disabled={isTaken}>
              {isTaken ? '✅ Taken at 9:00 AM' : 'Take Now (9:00 PM)'}
        </Button>
        {/*
        <Button variant="outline" size="icon"><Edit className="h-4 w-4"/></Button>
        <Button variant="outline" size="icon" className="text-destructive hover:text-destructive"><Trash className="h-4 w-4"/></Button>
        */}
      </CardFooter>
    </Card>
  )
}
