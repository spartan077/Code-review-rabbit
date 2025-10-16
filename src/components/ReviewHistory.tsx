import { Review } from '@/types/review';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface ReviewHistoryProps {
  reviews: Review[];
  onSelectReview: (review: Review) => void;
  onDeleteReview: (id: string) => void;
}

export function ReviewHistory({ reviews, onSelectReview, onDeleteReview }: ReviewHistoryProps) {
  return (
    <Card className="p-4">
      <h2 className="text-xl font-semibold mb-4">Review History</h2>
      <ScrollArea className="h-[500px]">
        <div className="space-y-2">
          {reviews.map(review => (
            <Card
              key={review.id}
              className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => onSelectReview(review)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className="font-medium">{review.projectName}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{format(new Date(review.createdAt), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm">Score: {review.overallScore}/100</span>
                    <span className="text-sm text-muted-foreground">
                      {review.files.length} files
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteReview(review.id);
                  }}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
          {reviews.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No reviews yet</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
