export interface ScanResult {
  id: string;
  type: 'url' | 'upi' | 'whatsapp' | 'telegram' | 'text' | 'email' | 'phone';
  rawValue: string;
  displayValue: string;
  timestamp: Date;
  metadata?: Record<string, string>;
}
