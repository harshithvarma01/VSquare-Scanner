import { useState, useCallback } from 'react';
import { Scan, Camera, Image, History, X } from 'lucide-react';
import { CameraScanner } from '@/components/Scanner/CameraScanner';
import { GalleryUpload } from '@/components/Scanner/GalleryUpload';
import { ScanResultCard } from '@/components/Scanner/ScanResultCard';
import { ScanHistory } from '@/components/Scanner/ScanHistory';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { parseScanResult } from '@/utils/scanParser';
import { ScanResult } from '@/types/scanner';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const Index = () => {
  const [activeTab, setActiveTab] = useState<'camera' | 'gallery'>('camera');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleScan = useCallback((rawValue: string) => {
    const parsed = parseScanResult(rawValue);
    const result: ScanResult = {
      ...parsed,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    
    setCurrentResult(result);
    setHistory(prev => [result, ...prev.slice(0, 49)]);
    setIsCameraActive(false);
    
    toast.success('Code scanned successfully!', {
      description: parsed.displayValue,
    });
  }, []);

  const clearHistory = () => {
    setHistory([]);
    toast.success('History cleared');
  };

  const handleHistorySelect = (result: ScanResult) => {
    setCurrentResult(result);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 container max-w-lg mx-auto px-4 py-6 pb-24">
        {/* Header */}
        <header className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-primary/10 mb-4">
            <img
              src="/favicon.ico"
              alt="VSquare logo"
              className="w-10 h-10 rounded-md"
            />
          </div>
          <h1 className="text-3xl font-bold text-gradient">VSquare</h1>
          <p className="text-muted-foreground mt-2">
            Scan QR codes instantly
          </p>
        </header>

        {/* Result overlay */}
        {currentResult && (
          <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4"
                onClick={() => setCurrentResult(null)}
              >
                <X className="w-6 h-6" />
              </Button>
              <ScanResultCard result={currentResult} />
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => setCurrentResult(null)}
              >
                Scan Another
              </Button>
            </div>
          </div>
        )}

        {/* History panel */}
        {showHistory && (
          <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-sm">
            <div className="container max-w-lg mx-auto px-4 py-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">Scan History</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowHistory(false)}
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>
              <ScanHistory 
                history={history} 
                onClear={clearHistory}
                onSelect={handleHistorySelect}
              />
            </div>
          </div>
        )}

        {/* Main scanner area */}
        <Tabs 
          value={activeTab} 
          onValueChange={(v) => {
            setActiveTab(v as 'camera' | 'gallery');
            setIsCameraActive(false);
          }}
          className="animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        >
          <TabsList className="grid w-full grid-cols-2 glass mb-6">
            <TabsTrigger 
              value="camera" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Camera className="w-4 h-4 mr-2" />
              Camera
            </TabsTrigger>
            <TabsTrigger 
              value="gallery"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Image className="w-4 h-4 mr-2" />
              Gallery
            </TabsTrigger>
          </TabsList>

          <TabsContent value="camera" className="mt-0">
            <CameraScanner 
              onScan={handleScan}
              isActive={isCameraActive}
              onToggle={() => setIsCameraActive(!isCameraActive)}
            />
          </TabsContent>

          <TabsContent value="gallery" className="mt-0">
            <GalleryUpload onScan={handleScan} />
          </TabsContent>
        </Tabs>

        {/* Features info */}
        <div 
          className="mt-8 grid grid-cols-3 gap-3 animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        >
          {[
            { icon: '🔗', label: 'Open Links' },
            { icon: '💬', label: 'WhatsApp' },
            { icon: '✈️', label: 'Telegram' },
          ].map((feature) => (
            <div 
              key={feature.label}
              className="glass rounded-xl p-4 text-center"
            >
              <span className="text-2xl">{feature.icon}</span>
              <p className="text-xs text-muted-foreground mt-2">{feature.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-border/50 p-4">
        <div className="container max-w-lg mx-auto flex justify-center gap-4">
          <Button
            variant="icon"
            size="icon-lg"
            className={cn(
              "relative",
              history.length > 0 && "after:absolute after:top-2 after:right-2 after:w-2 after:h-2 after:bg-primary after:rounded-full"
            )}
            onClick={() => setShowHistory(true)}
          >
            <History className="w-6 h-6" />
          </Button>
        </div>
      </nav>
    </div>
  );
};

export default Index;
