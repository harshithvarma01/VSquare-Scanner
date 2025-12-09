import { 
  Link, 
  CreditCard, 
  MessageCircle, 
  Send, 
  FileText, 
  Mail, 
  Phone,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { useState } from 'react';
import { ScanResult } from '@/types/scanner';
import { handleScanAction } from '@/utils/scanParser';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ScanResultCardProps {
  result: ScanResult;
  onClose?: () => void;
}

const typeConfig = {
  url: { icon: Link, label: 'Website', color: 'text-blue-400', action: 'Open Link' },
  upi: { icon: CreditCard, label: 'UPI Payment', color: 'text-success', action: 'Open Payment' },
  whatsapp: { icon: MessageCircle, label: 'WhatsApp', color: 'text-green-400', action: 'Open WhatsApp' },
  telegram: { icon: Send, label: 'Telegram', color: 'text-blue-400', action: 'Open Telegram' },
  text: { icon: FileText, label: 'Text', color: 'text-muted-foreground', action: 'Copy Text' },
  email: { icon: Mail, label: 'Email', color: 'text-primary', action: 'Send Email' },
  phone: { icon: Phone, label: 'Phone', color: 'text-primary', action: 'Call' },
};

export function ScanResultCard({ result, onClose }: ScanResultCardProps) {
  const [copied, setCopied] = useState(false);
  const config = typeConfig[result.type];
  const Icon = config.icon;

  const handleAction = () => {
    handleScanAction(result);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.rawValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-2xl p-6 shadow-elevated animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <div className={cn("p-3 rounded-xl bg-secondary/50", config.color)}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground">{config.label}</p>
          <p className="font-semibold text-foreground truncate">{result.displayValue}</p>
        </div>
      </div>

      {/* UPI Details (if applicable) */}
      {result.type === 'upi' && result.metadata && (
        <div className="mb-4 p-4 rounded-xl bg-secondary/30 space-y-2">
          {result.metadata.pa && (
            <p className="text-sm"><span className="text-muted-foreground">Pay to:</span> <span className="text-foreground">{result.metadata.pa}</span></p>
          )}
          {result.metadata.pn && (
            <p className="text-sm"><span className="text-muted-foreground">Name:</span> <span className="text-foreground">{result.metadata.pn}</span></p>
          )}
          {result.metadata.am && (
            <p className="text-lg font-bold text-success">₹{result.metadata.am}</p>
          )}
        </div>
      )}

      {/* Raw value */}
      <div className="mb-4 p-3 rounded-lg bg-secondary/20 font-mono text-xs text-muted-foreground break-all">
        {result.rawValue}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          variant="scanner"
          className="flex-1"
          onClick={handleAction}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          {config.action}
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={handleCopy}
        >
          {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>

      {/* Timestamp */}
      <p className="mt-4 text-xs text-muted-foreground text-center">
        Scanned {result.timestamp.toLocaleTimeString()}
      </p>
    </div>
  );
}
