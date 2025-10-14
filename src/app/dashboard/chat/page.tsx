'use client';

import { useState, useRef, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, Bot, Loader2, AlertTriangle, Siren } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: any;
  distressLevel?: number;
};

export default function ChatPage() {
  const { user, firestore } = useFirebase();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Assalam-o-Alaikum! How are you feeling today? I am here to listen and help in any way I can.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDistressPopup, setShowDistressPopup] = useState(false);
  const [lastDistressMessage, setLastDistressMessage] = useState<string | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!user || !firestore) return;

    const q = query(
      collection(firestore, 'users', user.uid, 'chatHistory', 'current', 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const newMessages: Message[] = [messages[0]];
      querySnapshot.forEach((doc) => {
        newMessages.push({ id: doc.id, ...doc.data() } as Message);
      });
      if(newMessages.length > 1) {
        setMessages(newMessages);
      }
    }, (error) => {
      console.error("Error fetching chat history: ", error);
      toast({
        title: "Error",
        description: "Could not load chat history.",
        variant: "destructive"
      });
    });

    return () => unsubscribe();
  }, [user, firestore]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !user || !firestore) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: serverTimestamp(),
    };

    setIsLoading(true);
    setInput('');
    
    // Add user message to Firestore
    await addDoc(collection(firestore, 'users', user.uid, 'chatHistory', 'current', 'messages'), {
      sender: 'user',
      content: input,
      timestamp: serverTimestamp()
    });

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid, message: input }),
      });

      if (!response.ok) {
        throw new Error('The AI is not available right now. Please try again later.');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: serverTimestamp(),
        distressLevel: data.distressLevel,
      };

      // Add assistant message to Firestore
      await addDoc(collection(firestore, 'users', user.uid, 'chatHistory', 'current', 'messages'), {
        sender: 'assistant',
        content: data.response,
        timestamp: serverTimestamp(),
        ...data
      });
      
      if (data.distressLevel >= 7) {
        setLastDistressMessage(input);
        setShowDistressPopup(true);
      }

    } catch (error: any) {
      console.error('AI Chat Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: error.message || "I'm having trouble connecting. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmergencyConfirm = async () => {
    if (!user) return;
    
    setShowDistressPopup(false);
    toast({
      title: "Sending Alert...",
      description: "Notifying your emergency contacts.",
    });

    try {
      const response = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.uid, 
          triggeredBy: 'ai_chat_confirmation',
          userMessage: lastDistressMessage,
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
    }
  };

  return (
    <>
      <Card className="flex flex-col h-[calc(100vh-10rem)]">
        <CardHeader>
          <h1 className="font-headline text-2xl font-semibold">AI Health Companion</h1>
          <p className="text-muted-foreground">Your personal assistant for emotional support and health queries.</p>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'flex items-start gap-3',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="h-9 w-9 border">
                      <AvatarFallback><Bot /></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-3 text-sm',
                      message.role === 'user'
                        ? 'bg-primary/90 text-primary-foreground'
                        : 'bg-muted',
                      message.distressLevel && message.distressLevel >= 7 && 'bg-destructive/10 border border-destructive/50'
                    )}
                  >
                    <p>{message.content}</p>
                    {message.distressLevel && message.distressLevel >= 7 && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <span>High distress detected.</span>
                        </div>
                      )}
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="h-9 w-9 border">
                      <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || 'User'} />
                      <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start gap-3 justify-start">
                  <Avatar className="h-9 w-9 border">
                    <AvatarFallback><Bot /></AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-4 py-3">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="pt-4 border-t">
          <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2">
            <Input
              id="message"
              placeholder="Type your message..."
              className="flex-1"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>

      <AlertDialog open={showDistressPopup} onOpenChange={setShowDistressPopup}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Siren className="h-6 w-6 text-destructive" />
              Do you need help?
            </AlertDialogTitle>
            <AlertDialogDescription>
              It sounds like you are in distress. Would you like to alert your emergency contacts now?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, I'm okay</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleEmergencyConfirm}
            >
              Yes, send alert
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
