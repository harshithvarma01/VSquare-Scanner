import { useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ImagePlus, Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface GalleryUploadProps {
  onScan: (result: string) => void;
}

export function GalleryUpload({ onScan }: GalleryUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Scan the image for QR content
    try {
      const html5QrCode = new Html5Qrcode('gallery-scanner');
      const result = await html5QrCode.scanFile(file, true);
      onScan(result);
      setIsProcessing(false);
    } catch (err) {
      console.error('Failed to scan image:', err);
      setError('No QR code found in the image');
      setIsProcessing(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {/* Hidden scanner element */}
      <div id="gallery-scanner" className="hidden" />

      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-border shadow-card animate-fade-in">
          <img 
            src={preview} 
            alt="Selected image" 
            className="w-full aspect-square object-cover"
          />
          
          {/* Overlay */}
          <div className={cn(
            "absolute inset-0 flex flex-col items-center justify-center",
            isProcessing ? "bg-background/80" : error ? "bg-destructive/20" : "bg-success/20"
          )}>
            {isProcessing ? (
              <>
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="mt-4 text-foreground font-medium">Scanning image...</p>
              </>
            ) : error ? (
              <p className="text-destructive font-medium px-4 text-center">{error}</p>
            ) : null}
          </div>

          {/* Clear button */}
          <Button
            variant="glass"
            size="icon"
            className="absolute top-3 right-3"
            onClick={clearPreview}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      ) : (
        <div 
          onClick={triggerFileSelect}
          className={cn(
            "aspect-square rounded-2xl border-2 border-dashed border-border",
            "flex flex-col items-center justify-center gap-4 p-8",
            "bg-secondary/30 cursor-pointer transition-all duration-300",
            "hover:border-primary hover:bg-secondary/50",
            "group"
          )}
        >
          <div className="p-6 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <ImagePlus className="w-12 h-12 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">Upload from Gallery</p>
            <p className="text-sm text-muted-foreground mt-1">
              Select an image with a QR code
            </p>
          </div>
        </div>
      )}

      {/* Upload button */}
      <div className="mt-6 flex justify-center">
        <Button
          variant="outline"
          size="lg"
          onClick={triggerFileSelect}
          className="w-full max-w-xs"
        >
          <Upload className="w-5 h-5 mr-2" />
          Choose Image
        </Button>
      </div>
    </div>
  );
}
