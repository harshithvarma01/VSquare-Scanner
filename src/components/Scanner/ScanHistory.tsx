import { 
  Link, 
  CreditCard, 
  MessageCircle, 
  Send, 
  FileText, 
  Mail, 
  Phone,
  Trash2,
  Clock
} from 'lucide-react';
import { ScanResult } from '@/types/scanner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ScanHistoryProps {
  history: ScanResult[];
  onClear: () => void;
  onSelect: (result: ScanResult) => void;
}

const typeIcons = {
  url: Link,
  upi: CreditCard,
  whatsapp: MessageCircle,
  telegram: Send,
  text: FileText,
  email: Mail,
  phone: Phone,
};

const typeColors = {
  url: 'bg-blue-500/20 text-blue-400',
  upi: 'bg-success/20 text-success',
  whatsapp: 'bg-green-500/20 text-green-400',
  telegram: 'bg-blue-500/20 text-blue-400',
  text: 'bg-muted text-muted-foreground',
  email: 'bg-primary/20 text-primary',
  phone: 'bg-primary/20 text-primary',
};

export function ScanHistory({ history, onClear, onSelect }: ScanHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Clock className="w-12 h-12 text-muted-foreground/50 mb-4" />
        <p className="text-muted-foreground">No scan history yet</p>
        <p className="text-sm text-muted-foreground/70 mt-1">
          Scanned codes will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Recent Scans</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Clear
        </Button>
      </div>

      <div className="space-y-2">
        {history.map((result) => {
          const Icon = typeIcons[result.type];
          return (
            <div
              key={result.id}
              onClick={() => onSelect(result)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl",
                "bg-secondary/30 hover:bg-secondary/50",
                "cursor-pointer transition-all duration-200",
                "border border-transparent hover:border-primary/30"
              )}
            >
              <div className={cn("p-2 rounded-lg", typeColors[result.type])}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm truncate">
                  {result.displayValue}
                </p>
                <p className="text-xs text-muted-foreground">
                  {result.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
