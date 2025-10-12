'use client';

import { useState } from 'react';
import { generatePersonalizedDietExercisePlans, PersonalizedDietExercisePlansOutput } from '@/ai/flows/personalized-diet-exercise-plans';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Utensils, Dumbbell } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function PlansPage() {
  const [healthData, setHealthData] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<PersonalizedDietExercisePlansOutput | null>(null);
  const { toast } = useToast();

  const handleGeneratePlan = async () => {
    if (!healthData.trim()) {
      toast({
        title: "Input Required",
        description: "Please describe your weekly health data, including diet and exercise habits.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setPlan(null);

    try {
      const result = await generatePersonalizedDietExercisePlans({ weeklyHealthData: healthData });
      setPlan(result);
      toast({
        title: "Plan Generated!",
        description: "Your personalized diet and exercise plan is ready.",
      });
    } catch (error) {
      console.error("Plan generation error:", error);
      toast({
        title: "Generation Error",
        description: "Could not generate a plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderPlanContent = (content: string) => {
    const sections = content.split('\n\n');
    return sections.map((section, index) => {
      const lines = section.split('\n');
      const title = lines[0];
      const items = lines.slice(1);
      return (
        <div key={index} className="mb-4">
          <h4 className="font-headline font-semibold text-lg mb-2">{title}</h4>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            {items.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      );
    });
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Personalized Diet &amp; Exercise Plans</CardTitle>
          <CardDescription>
            Enter your weekly health details to receive a customized, Pakistani-friendly plan from our AI expert.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Describe your weekly health data. For example: 'I am a 65-year-old male with type 2 diabetes. I usually eat roti and salan for lunch and dinner. I walk for 20 minutes, three times a week. I feel tired most days.'"
            className="min-h-[120px]"
            value={healthData}
            onChange={(e) => setHealthData(e.target.value)}
            disabled={isLoading}
          />
          <Button onClick={handleGeneratePlan} disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Plan
          </Button>
        </CardContent>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 font-semibold">Our AI is crafting your personalized plan...</p>
            <p className="text-muted-foreground">This may take a moment.</p>
          </CardContent>
        </Card>
      )}

      {plan && (
        <Tabs defaultValue="diet" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="diet" className="gap-2">
              <Utensils className="h-5 w-5"/> Diet Plan
            </TabsTrigger>
            <TabsTrigger value="exercise" className="gap-2">
              <Dumbbell className="h-5 w-5"/> Exercise Plan
            </TabsTrigger>
          </TabsList>
          <TabsContent value="diet">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Utensils /> Your Personalized Diet Plan</CardTitle>
                <CardDescription>A weekly meal plan tailored to Pakistani cuisine and your health needs.</CardDescription>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                {renderPlanContent(plan.dietPlan)}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="exercise">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Dumbbell /> Your Personalized Exercise Plan</CardTitle>
                <CardDescription>A gentle exercise routine designed for your fitness level.</CardDescription>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                {renderPlanContent(plan.exercisePlan)}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
