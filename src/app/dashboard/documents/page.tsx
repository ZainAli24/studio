'use client';

import { useState, useCallback } from 'react';
import { processMedicalDocument, ProcessMedicalDocumentOutput } from '@/ai/flows/smart-document-processing';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud, Loader2, FileText, Pill, Calendar, Activity, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

function dataUriToBlob(dataUri: string): Blob {
    const [header, base64Data] = dataUri.split(',');
    const mime = header.match(/:(.*?);/)?.[1];
    const byteString = atob(base64Data);
    let n = byteString.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = byteString.charCodeAt(n);
    }
    return new Blob([u8arr], {type: mime});
}


export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedData, setExtractedData] = useState<ProcessMedicalDocumentOutput | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setExtractedData(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.jpg'], 'application/pdf': ['.pdf'] },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  const handleProcessDocument = async () => {
    if (!file || !preview) return;

    setIsLoading(true);
    setExtractedData(null);

    try {
      const result = await processMedicalDocument({ documentDataUri: preview });
      setExtractedData(result);
      toast({
        title: "Success",
        description: "Document processed and information extracted.",
        variant: "default",
      });
    } catch (error) {
      console.error("Document processing error:", error);
      toast({
        title: "Processing Error",
        description: "Could not extract information from the document. Please try again with a clearer image.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setExtractedData(null);
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Smart Document Processing</CardTitle>
          <CardDescription>
            Upload a medical prescription or report to automatically extract key information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!preview ? (
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors ${
                isDragActive ? 'border-primary bg-primary/10' : ''
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-center text-muted-foreground">
                {isDragActive ? 'Drop the file here...' : 'Drag & drop a file here, or click to select'}
              </p>
              <p className="text-xs text-muted-foreground/80 mt-1">PNG, JPG, or PDF (Max 10MB)</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                {file?.type.startsWith('image/') ? (
                  <Image src={preview} alt="Preview" width={500} height={300} className="rounded-lg object-contain w-full" />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 bg-muted rounded-lg">
                    <FileText className="h-16 w-16 text-muted-foreground" />
                    <p className="font-medium mt-2">{file?.name}</p>
                    <p className="text-sm text-muted-foreground">{file?.type}</p>
                  </div>
                )}
                 <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={clearFile}>
                    <X className="h-4 w-4"/>
                </Button>
              </div>

              <Button onClick={handleProcessDocument} disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Extract Information'
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Extracted Information</CardTitle>
          <CardDescription>
            Data extracted from your document will appear here. You can then save them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded animate-pulse w-1/3"></div>
              <div className="h-6 bg-muted rounded animate-pulse w-full"></div>
              <div className="h-6 bg-muted rounded animate-pulse w-3/4"></div>
              <div className="h-8 bg-muted rounded animate-pulse w-1/3 mt-6"></div>
              <div className="h-6 bg-muted rounded animate-pulse w-1/2"></div>
            </div>
          ) : extractedData ? (
            <div className="space-y-6">
              <InfoSection title="Medications" icon={Pill} data={extractedData.medications} color="text-green-500" />
              <InfoSection title="Dosages" icon={Pill} data={extractedData.dosages} color="text-blue-500" />
              <InfoSection title="Appointment Dates" icon={Calendar} data={extractedData.appointmentDates} color="text-purple-500" />
              <InfoSection title="Diseases" icon={Activity} data={extractedData.diseases} color="text-yellow-500" />
               <CardFooter className="p-0 pt-4">
                <Button>Save Extracted Information</Button>
              </CardFooter>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-10 h-full">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">Upload a document to see the extracted data.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const InfoSection = ({ title, icon: Icon, data, color }: { title: string; icon: React.ElementType; data: string[]; color: string }) => {
  if (!data || data.length === 0) return null;

  return (
    <div>
      <h3 className={`flex items-center gap-2 font-headline text-lg font-semibold ${color}`}>
        <Icon className="h-5 w-5" />
        {title}
      </h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {data.map((item, index) => (
          <Badge key={index} variant="secondary" className="text-sm py-1 px-3">{item}</Badge>
        ))}
      </div>
    </div>
  );
};
