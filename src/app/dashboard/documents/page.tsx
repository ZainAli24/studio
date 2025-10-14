'use client';

import { useState, useCallback, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { UploadCloud, Loader2, FileText, Pill, Calendar, Activity, X, Trash2, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DocumentStatus = 'processing' | 'completed' | 'failed';
interface MedicalDocument {
  id: string;
  fileName: string;
  fileURL: string;
  uploadedAt: { toDate: () => Date };
  status: DocumentStatus;
  aiAnalysis?: any;
  error?: string;
}

export default function DocumentsPage() {
  const { user, firestore } = useFirebase();
  const [uploadingFiles, setUploadingFiles] = useState<any[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<MedicalDocument | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    if (!user || !firestore) return;

    const q = query(collection(firestore, 'users', user.uid, 'medicalDocs'), orderBy('uploadedAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalDocument));
      setDocuments(docsData);
    }, (error) => {
      console.error("Error fetching documents:", error);
      toast({ title: "Failed to load documents", variant: "destructive" });
    });

    return () => unsubscribe();
  }, [user, firestore, toast]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (!user || !firestore) return;
    
    const storage = getStorage();

    acceptedFiles.forEach(file => {
      const fileId = Date.now().toString();
      const newFile = { id: fileId, file, progress: 0, error: null };
      setUploadingFiles(prev => [...prev, newFile]);

      const storageRef = ref(storage, `medical-documents/${user.uid}/${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);
      
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadingFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress } : f));
        },
        (error) => {
          console.error("Upload failed:", error);
          setUploadingFiles(prev => prev.map(f => f.id === fileId ? { ...f, error: 'Upload failed' } : f));
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          await addDoc(collection(firestore, 'users', user.uid, 'medicalDocs'), {
            fileName: file.name,
            fileURL: downloadURL,
            uploadedAt: serverTimestamp(),
            status: 'processing',
          });
          
          setUploadingFiles(prev => prev.filter(f => f.id !== fileId));
          toast({
            title: "Upload Complete!",
            description: `${file.name} is now being processed by our AI.`,
          });
        }
      );
    });
  }, [user, firestore, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.jpg'], 'application/pdf': ['.pdf'] },
    maxSize: 10 * 1024 * 1024,
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Smart Document Processing</CardTitle>
          <CardDescription>
            Upload medical prescriptions or reports to automatically extract key information. The AI will process them in the background.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors ${
              isDragActive ? 'border-primary bg-primary/10' : ''
            }`}
          >
            <input {...getInputProps()} />
            <UploadCloud className="h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-center text-muted-foreground">
              {isDragActive ? 'Drop files here...' : 'Drag & drop files here, or click to select'}
            </p>
            <p className="text-xs text-muted-foreground/80 mt-1">PNG, JPG, or PDF (Max 10MB)</p>
          </div>
          {uploadingFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadingFiles.map(f => (
                <div key={f.id} className="p-2 border rounded-lg">
                  <p className="text-sm font-medium truncate">{f.file.name}</p>
                  <Progress value={f.progress} className="h-2 mt-1" />
                   {f.error && <p className="text-xs text-destructive mt-1">{f.error}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Uploaded Documents</CardTitle>
          <CardDescription>Your processed and pending medical records.</CardDescription>
        </CardHeader>
        <CardContent>
          {documents.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {documents.map(doc => (
                    <DocumentCard key={doc.id} document={doc} onSelect={() => setSelectedDoc(doc)} />
                ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-10 h-full">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">You haven't uploaded any documents yet.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedDoc && (
        <DocumentDetailsModal
            isOpen={!!selectedDoc}
            onClose={() => setSelectedDoc(null)}
            document={selectedDoc}
        />
      )}
    </div>
  );
}

function DocumentCard({ document, onSelect }: { document: MedicalDocument, onSelect: () => void }) {
    const statusConfig = {
        processing: { icon: <Loader2 className="h-4 w-4 animate-spin"/>, text: "Processing", color: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400" },
        completed: { icon: "✅", text: "Completed", color: "bg-green-500/20 text-green-700 dark:text-green-400" },
        failed: { icon: "❌", text: "Failed", color: "bg-red-500/20 text-red-700 dark:text-red-400" }
    }
    const currentStatus = statusConfig[document.status];

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <CardTitle className="font-headline text-lg truncate">{document.fileName}</CardTitle>
                        <CardDescription>{document.uploadedAt ? formatDistanceToNow(document.uploadedAt.toDate(), { addSuffix: true }) : 'Just now'}</CardDescription>
                    </div>
                    <Badge variant="outline" className={`flex items-center gap-1.5 ${currentStatus.color}`}>{currentStatus.icon} {currentStatus.text}</Badge>
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
                 {document.status === 'completed' && document.aiAnalysis?.summary ? (
                    <p className="text-sm text-muted-foreground italic border-l-2 pl-3">"{document.aiAnalysis.summary}"</p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {document.status === 'processing' ? 'AI is analyzing your document...' : (document.status === 'failed' ? document.error || 'Processing failed.' : 'No summary available.')}
                    </p>
                )}
            </CardContent>
            <CardFooter>
                 <Button onClick={onSelect} className="w-full" disabled={document.status !== 'completed'}>View Details</Button>
            </CardFooter>
        </Card>
    )
}

function DocumentDetailsModal({isOpen, onClose, document}: {isOpen: boolean, onClose: () => void, document: MedicalDocument}) {
  const { aiAnalysis } = document;
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
            <DialogTitle className="font-headline">{document.fileName}</DialogTitle>
            <DialogDescription>
                AI-extracted information from your document.
            </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
                {aiAnalysis.summary && <InfoSection title="Summary" data={[aiAnalysis.summary]} />}
                {aiAnalysis.medications && <InfoSection title="Medications" icon={Pill} data={aiAnalysis.medications.map((m: any) => `${m.name} ${m.dosage} - ${m.frequency}`)} color="text-green-500" />}
                {aiAnalysis.appointments && <InfoSection title="Appointments" icon={Calendar} data={aiAnalysis.appointments.map((a: any) => `${a.doctorName} on ${a.dateTime}`)} color="text-purple-500" />}
                {aiAnalysis.diseases && <InfoSection title="Diseases" icon={Activity} data={aiAnalysis.diseases.map((d: any) => `${d.name} (${d.severity})`)} color="text-yellow-500" />}

                <div className="mt-4">
                  <a href={document.fileURL} target="_blank" rel="noopener noreferrer" className="w-full">
                    <Button variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" /> Download Original Document
                    </Button>
                   </a>
                </div>
            </div>
        </DialogContent>
    </Dialog>
  )
}

const InfoSection = ({ title, icon: Icon, data, color }: { title: string; icon?: React.ElementType; data: string[]; color?: string }) => {
  if (!data || data.length === 0) return null;

  return (
    <div>
      <h3 className={`flex items-center gap-2 font-headline text-lg font-semibold mb-2 ${color || ''}`}>
        {Icon && <Icon className="h-5 w-5" />}
        {title}
      </h3>
      <div className="space-y-1 text-sm text-muted-foreground bg-secondary/50 p-3 rounded-md">
        {data.map((item, index) => (
          <p key={index}>{item}</p>
        ))}
      </div>
    </div>
  );
};
