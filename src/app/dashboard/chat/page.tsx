'use client';

import { useState, useRef, useEffect } from 'react';
import { aiChatCompanion } from '@/ai/flows/ai-chat-companion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, Bot, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isDistressed?: boolean;
};

const CHAT_HISTORY_LIMIT = 10;

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Assalam-o-Alaikum! How are you feeling today? I am here to listen and help in any way I can.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Get the last N messages for a scalable history ("sliding window")
      const chatHistory = newMessages
        .slice(-CHAT_HISTORY_LIMIT)
        .map(({ role, content }) => ({ role, content: content as string}));

      const response = await aiChatCompanion({ userInput: input, chatHistory });
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        isDistressed: response.isDistressed,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (response.isDistressed) {
        toast({
          variant: "destructive",
          title: "Distress Detected",
          description: "It seems you may be feeling down. Please consider reaching out to a family member or a professional for support.",
        })
      }

    } catch (error) {
      console.error('AI Chat Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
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
                    message.isDistressed && 'bg-destructive/10 border border-destructive/50'
                  )}
                >
                  <p>{message.content}</p>
                   {message.isDistressed && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Emotional support suggested.</span>
                      </div>
                    )}
                </div>
                 {message.role === 'user' && (
                  <Avatar className="h-9 w-9 border">
                    <AvatarFallback><User /></AvatarFallback>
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
  );
}
