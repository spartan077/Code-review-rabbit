import { useState, useEffect } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { FileTree } from '@/components/FileTree';
import { CodeEditor } from '@/components/CodeEditor';
import { ReviewPanel } from '@/components/ReviewPanel';
import { ReviewHistory } from '@/components/ReviewHistory';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CodeFile, Review } from '@/types/review';
import { analyzeCode, autoFixCode } from '@/lib/gemini';
import { getLanguageFromFilename } from '@/lib/languages';
import { saveReview, getReviews, deleteReview } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Code2 } from 'lucide-react';

const Index = () => {
  const [currentReview, setCurrentReview] = useState<Review | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fixingFileId, setFixingFileId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setReviews(getReviews());
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    const filesArray = Array.from(files);
    
    const review: Review = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      projectName: `Review ${new Date().toLocaleString()}`,
      overallScore: 0,
      files: [],
      isAnalyzing: true,
    };
    
    setCurrentReview(review);
    setIsAnalyzing(true);

    try {
      const fileContents = await Promise.all(
        filesArray.map(async (file) => ({
          name: file.name,
          content: await file.text(),
          language: getLanguageFromFilename(file.name),
        }))
      );

      const analysis = await analyzeCode(fileContents);

      console.log('🔍 Analysis result:', analysis);
      console.log('📊 Number of files analyzed:', analysis.files?.length || 0);

      const analyzedFiles: CodeFile[] = analysis.files.map((fileAnalysis: any, idx: number) => {
        const metrics = fileAnalysis.metrics;
        const score = Math.round(
          (metrics.modularity + metrics.readability + metrics.maintainability + 
           metrics.performance + metrics.security + metrics.documentation + 
           metrics.bestPractices) / 7
        );

        return {
          id: `${review.id}-${idx}`,
          name: fileContents[idx].name,
          path: fileContents[idx].name,
          content: fileContents[idx].content,
          language: fileContents[idx].language,
          score,
          metrics,
          issues: fileAnalysis.issues.map((issue: any, issueIdx: number) => {
            console.log(`🐛 Issue ${issueIdx + 1}:`, issue);
            return {
              id: `${review.id}-${idx}-${issueIdx}`,
              fileId: `${review.id}-${idx}`,
              ...issue,
            };
          }),
        };
      });

      const overallScore = Math.round(
        analyzedFiles.reduce((sum, f) => sum + f.score, 0) / analyzedFiles.length
      );

      const completedReview: Review = {
        ...review,
        files: analyzedFiles,
        overallScore,
        isAnalyzing: false,
      };

      setCurrentReview(completedReview);
      saveReview(completedReview);
      setReviews(getReviews());
      setSelectedFileId(analyzedFiles[0]?.id || null);

      toast({
        title: 'Analysis Complete',
        description: `Analyzed ${analyzedFiles.length} files with an overall score of ${overallScore}/100`,
      });
    } catch (error: any) {
      toast({
        title: 'Analysis Failed',
        description: error.message || 'Failed to analyze code. Please check your API key.',
        variant: 'destructive',
      });
      setCurrentReview(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAutoFix = async (fileId: string) => {
    if (!currentReview) return;
    
    const file = currentReview.files.find(f => f.id === fileId);
    if (!file) return;

    setFixingFileId(fileId);

    try {
      const correctedContent = await autoFixCode(file.name, file.content, file.issues);
      
      const updatedReview = {
        ...currentReview,
        files: currentReview.files.map(f =>
          f.id === fileId ? { ...f, correctedContent } : f
        ),
      };

      setCurrentReview(updatedReview);
      saveReview(updatedReview);
      setReviews(getReviews());

      toast({
        title: 'Auto-Fix Complete',
        description: 'Code has been corrected. Review the changes and download if satisfied.',
      });
    } catch (error: any) {
      toast({
        title: 'Auto-Fix Failed',
        description: error.message || 'Failed to fix code',
        variant: 'destructive',
      });
    } finally {
      setFixingFileId(null);
    }
  };

  const handleDownload = (fileId: string) => {
    if (!currentReview) return;
    
    const file = currentReview.files.find(f => f.id === fileId);
    if (!file || !file.correctedContent) return;

    const blob = new Blob([file.correctedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fixed_${file.name}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectReview = (review: Review) => {
    setCurrentReview(review);
    setSelectedFileId(review.files[0]?.id || null);
  };

  const handleDeleteReview = (id: string) => {
    deleteReview(id);
    setReviews(getReviews());
    if (currentReview?.id === id) {
      setCurrentReview(null);
      setSelectedFileId(null);
    }
  };

  const selectedFile = currentReview?.files.find(f => f.id === selectedFileId);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">Code Review AI</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {!currentReview ? (
          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="upload">New Review</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="mt-6">
              <div className="max-w-2xl mx-auto">
                <FileUpload onFilesSelected={handleFilesSelected} />
              </div>
            </TabsContent>
            <TabsContent value="history" className="mt-6">
              <div className="max-w-2xl mx-auto">
                <ReviewHistory
                  reviews={reviews}
                  onSelectReview={handleSelectReview}
                  onDeleteReview={handleDeleteReview}
                />
              </div>
            </TabsContent>
          </Tabs>
        ) : isAnalyzing ? (
          <Card className="max-w-2xl mx-auto p-12">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-16 h-16 animate-spin text-primary" />
              <h2 className="text-2xl font-semibold">Analyzing Code...</h2>
              <p className="text-muted-foreground text-center">
                Our AI is reviewing your code for issues, security vulnerabilities, and optimization opportunities.
              </p>
            </div>
          </Card>
        ) : (
          <div className="h-[calc(100vh-180px)] flex gap-4">
            {/* Left Panel - File Tree */}
            <Card className="w-64 p-4 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Files</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrentReview(null);
                    setSelectedFileId(null);
                  }}
                >
                  New Review
                </Button>
              </div>
              <div className="flex-1 min-h-0">
                <FileTree
                  files={currentReview.files}
                  selectedFileId={selectedFileId || undefined}
                  onFileSelect={setSelectedFileId}
                />
              </div>
            </Card>

            {/* Center Panel - Code Editor */}
            <div className="flex-1 min-w-0">
              {selectedFile ? (
                <CodeEditor file={selectedFile} showCorrected={!!selectedFile.correctedContent} />
              ) : (
                <Card className="h-full flex items-center justify-center">
                  <p className="text-muted-foreground">Select a file to view</p>
                </Card>
              )}
            </div>

            {/* Right Panel - Review Details */}
            <div className="w-96 min-h-0">
              {selectedFile ? (
                <ReviewPanel
                  file={selectedFile}
                  onAutoFix={() => handleAutoFix(selectedFile.id)}
                  onDownload={() => handleDownload(selectedFile.id)}
                  isFixing={fixingFileId === selectedFile.id}
                />
              ) : (
                <Card className="h-full flex items-center justify-center p-4">
                  <p className="text-muted-foreground text-center">
                    Select a file to see review details
                  </p>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
