import { File, Folder, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { CodeFile } from '@/types/review';
import { cn } from '@/lib/utils';

interface FileTreeProps {
  files: CodeFile[];
  selectedFileId?: string;
  onFileSelect: (fileId: string) => void;
}

interface TreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children: TreeNode[];
  file?: CodeFile;
}

function buildTree(files: CodeFile[]): TreeNode {
  const root: TreeNode = { name: 'root', path: '', isDirectory: true, children: [] };

  files.forEach(file => {
    const parts = file.path.split('/');
    let currentNode = root;

    parts.forEach((part, index) => {
      const isLastPart = index === parts.length - 1;
      let child = currentNode.children.find(c => c.name === part);

      if (!child) {
        child = {
          name: part,
          path: parts.slice(0, index + 1).join('/'),
          isDirectory: !isLastPart,
          children: [],
          file: isLastPart ? file : undefined
        };
        currentNode.children.push(child);
      }

      currentNode = child;
    });
  });

  return root;
}

function TreeNodeComponent({ 
  node, 
  level = 0, 
  selectedFileId, 
  onFileSelect 
}: { 
  node: TreeNode; 
  level?: number; 
  selectedFileId?: string; 
  onFileSelect: (fileId: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(true);
  
  const isSelected = node.file?.id === selectedFileId;
  const hasErrors = node.file?.issues.some(i => i.severity === 'error');
  const hasWarnings = node.file?.issues.some(i => i.severity === 'warning');

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-1 px-2 rounded cursor-pointer hover:bg-accent/50 transition-colors",
          isSelected && "bg-accent"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => {
          if (node.isDirectory) {
            setIsOpen(!isOpen);
          } else if (node.file) {
            onFileSelect(node.file.id);
          }
        }}
      >
        {node.isDirectory ? (
          isOpen ? <FolderOpen className="w-4 h-4 text-blue-400" /> : <Folder className="w-4 h-4 text-blue-400" />
        ) : (
          <File className="w-4 h-4 text-muted-foreground" />
        )}
        <span className="text-sm flex-1">{node.name}</span>
        {hasErrors && <span className="w-2 h-2 rounded-full bg-red-500" />}
        {!hasErrors && hasWarnings && <span className="w-2 h-2 rounded-full bg-yellow-500" />}
      </div>
      {node.isDirectory && isOpen && (
        <div>
          {node.children.map(child => (
            <TreeNodeComponent
              key={child.path}
              node={child}
              level={level + 1}
              selectedFileId={selectedFileId}
              onFileSelect={onFileSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileTree({ files, selectedFileId, onFileSelect }: FileTreeProps) {
  const tree = buildTree(files);

  return (
    <div className="h-full overflow-y-auto">
      {tree.children.map(node => (
        <TreeNodeComponent
          key={node.path}
          node={node}
          selectedFileId={selectedFileId}
          onFileSelect={onFileSelect}
        />
      ))}
    </div>
  );
}
