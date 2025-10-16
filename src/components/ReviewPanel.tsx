import { CodeFile, Severity } from '@/types/review';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Wand2, AlertCircle, AlertTriangle, Info, Download } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ReviewPanelProps {
  file: CodeFile;
  onAutoFix: () => void;
  onDownload: () => void;
  isFixing?: boolean;
}

const severityIcons = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const severityColors = {
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
};

function MetricBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}/100</span>
      </div>
      <Progress value={value} className="h-2" />
    </div>
  );
}

export function ReviewPanel({ file, onAutoFix, onDownload, isFixing }: ReviewPanelProps) {
  console.log('📋 ReviewPanel received file:', file.name);
  console.log('📋 Issues count:', file.issues.length);

  // Debug first few issues to see their structure
  console.log('📋 First issue details:', file.issues[0]);
  console.log('📋 Second issue details:', file.issues[1]);
  console.log('📋 Issue keys:', Object.keys(file.issues[0] || {}));

  const errorCount = file.issues.filter(i => i.severity === 'error').length;
  const warningCount = file.issues.filter(i => i.severity === 'warning').length;
  const infoCount = file.issues.filter(i => i.severity === 'info').length;

  console.log('📊 Issue counts:', { errorCount, warningCount, infoCount });

  // Debug severity distribution
  const severityCounts = file.issues.reduce((acc, issue) => {
    acc[issue.severity] = (acc[issue.severity] || 0) + 1;
    return acc;
  }, {});
  console.log('📈 Severity distribution:', severityCounts);

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Overall Score</h3>
          <span className="text-3xl font-bold">{file.score}/100</span>
        </div>
        
        <div className="space-y-3">
          <MetricBar label="Modularity" value={file.metrics.modularity} />
          <MetricBar label="Readability" value={file.metrics.readability} />
          <MetricBar label="Maintainability" value={file.metrics.maintainability} />
          <MetricBar label="Performance" value={file.metrics.performance} />
          <MetricBar label="Security" value={file.metrics.security} />
          <MetricBar label="Documentation" value={file.metrics.documentation} />
          <MetricBar label="Best Practices" value={file.metrics.bestPractices} />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Issues Found</h3>
          <div className="flex gap-2">
            <Badge variant="destructive">{errorCount} Errors</Badge>
            <Badge variant="default" className="bg-yellow-500">{warningCount} Warnings</Badge>
            <Badge variant="secondary">{infoCount} Info</Badge>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={onAutoFix} 
            disabled={isFixing || file.issues.length === 0}
            className="flex-1"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            {isFixing ? 'Fixing...' : 'Auto-Fix All'}
          </Button>
          <Button 
            onClick={onDownload} 
            variant="outline"
            disabled={!file.correctedContent}
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Absolutely minimal approach - no Card, no complex CSS */}
    <div style={{height: '400px', border: '2px solid red', background: 'white'}}>
      <div style={{padding: '16px', borderBottom: '1px solid #e5e7eb', background: '#f9fafb'}}>
        <h3 style={{margin: 0, fontSize: '18px', fontWeight: 'bold'}}>
          DETAILED ISSUES ({file.issues.length})
        </h3>
      </div>

      <div style={{height: '320px', overflowY: 'auto', padding: '16px'}}>
        {/* CRITICAL DEBUG TEXT - IMPOSSIBLE TO MISS */}
        <div style={{background: 'red', color: 'white', padding: '8px', fontWeight: 'bold', marginBottom: '16px', textAlign: 'center'}}>
          🔴 DEBUG: SHOWING {file.issues.length} ISSUES 🔴
        </div>

        {/* Show ALL issues now */}
        {file.issues.map((issue, index) => (
          <div key={issue.id} style={{
            border: '2px solid black',
            padding: '12px',
            marginBottom: '12px',
            background: issue.severity === 'error' ? '#ffe6e6' :
                           issue.severity === 'warning' ? '#fff3cd' : '#e6f3ff',
            borderRadius: '4px',
            borderLeftWidth: '6px',
            borderLeftColor: issue.severity === 'error' ? '#dc3545' :
                              issue.severity === 'warning' ? '#ffc107' : '#007bff'
          }}>
            <div style={{fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px'}}>
              <span style={{
                background: issue.severity === 'error' ? '#dc3545' :
                           issue.severity === 'warning' ? '#ffc107' : '#007bff',
                color: 'white',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 'bold'
              }}>
                {issue.severity.toUpperCase()}
              </span>
              ISSUE #{index + 1} - Line {issue.lineNumber} ({issue.category})
            </div>
            <div style={{marginBottom: '4px', fontSize: '14px'}}>
              <strong>Description:</strong> {issue.description}
            </div>
            <div style={{fontSize: '13px', color: '#555'}}>
              <strong>Fix:</strong> {issue.suggestedFix}
            </div>
          </div>
        ))}

        {file.issues.length === 0 && (
          <div style={{textAlign: 'center', padding: '32px', color: '#666'}}>
            No issues found! Great code! 🎉
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
