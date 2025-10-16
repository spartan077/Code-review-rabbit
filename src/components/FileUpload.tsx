import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileCode } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
}

export function FileUpload({ onFilesSelected }: FileUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesSelected(acceptedFiles);
  }, [onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/*': ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.go', '.rs', '.php', '.rb', '.swift', '.kt', '.html', '.css', '.scss', '.json', '.xml', '.yaml', '.yml', '.md', '.sql', '.sh', '.vue']
    }
  });

  return (
    <Card className="p-12 border-2 border-dashed hover:border-primary/50 transition-colors">
      <div {...getRootProps()} className="cursor-pointer text-center">
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          {isDragActive ? (
            <>
              <Upload className="w-16 h-16 text-primary animate-bounce" />
              <p className="text-xl font-medium">Drop files here...</p>
            </>
          ) : (
            <>
              <FileCode className="w-16 h-16 text-muted-foreground" />
              <div className="space-y-2">
                <p className="text-xl font-medium">Drop code files here or click to browse</p>
                <p className="text-sm text-muted-foreground">
                  Supports .js, .py, .java, .ts, .jsx, .cpp, .go, and more
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
