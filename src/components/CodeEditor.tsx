import Editor from '@monaco-editor/react';
import { CodeFile } from '@/types/review';
import { Card } from '@/components/ui/card';

interface CodeEditorProps {
  file: CodeFile;
  showCorrected?: boolean;
}

export function CodeEditor({ file, showCorrected = false }: CodeEditorProps) {
  const content = showCorrected && file.correctedContent ? file.correctedContent : file.content;

  // Create decorations for issues
  const decorations = file.issues.map(issue => ({
    range: {
      startLineNumber: issue.lineNumber,
      startColumn: 1,
      endLineNumber: issue.lineNumber,
      endColumn: 1000
    },
    options: {
      isWholeLine: true,
      className: issue.severity === 'error' ? 'bg-red-500/10' : 
                 issue.severity === 'warning' ? 'bg-yellow-500/10' : 
                 'bg-blue-500/10',
      glyphMarginClassName: issue.severity === 'error' ? 'bg-red-500' : 
                           issue.severity === 'warning' ? 'bg-yellow-500' : 
                           'bg-blue-500'
    }
  }));

  return (
    <Card className="h-full overflow-hidden">
      <Editor
        height="100%"
        language={file.language}
        value={content}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          fontSize: 14,
          lineNumbers: 'on',
          glyphMargin: true,
        }}
        onMount={(editor) => {
          editor.createDecorationsCollection(decorations);
        }}
      />
    </Card>
  );
}
