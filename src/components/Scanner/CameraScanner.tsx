import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, CameraOff, SwitchCamera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Restrict detection to QR codes for the VSquare experience
const SUPPORTED_FORMATS = [Html5QrcodeSupportedFormats.QR_CODE];

interface CameraScannerProps {
  onScan: (result: string) => void;
  isActive: boolean;
  onToggle: () => void;
}

export function CameraScanner({ onScan, isActive, onToggle }: CameraScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const hasScannedRef = useRef(false);
  const lastScannedValueRef = useRef<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Reset scan state when camera becomes inactive
  useEffect(() => {
    if (!isActive) {
      hasScannedRef.current = false;
      // Clear the last scanned value after a delay to allow scanning the same code again
      const timer = setTimeout(() => {
        lastScannedValueRef.current = null;
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  useEffect(() => {
    if (isActive && !scannerRef.current) {
      hasScannedRef.current = false;
      initializeScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isActive]);

  useEffect(() => {
    if (isActive && scannerRef.current && hasPermission) {
      restartWithNewCamera();
    }
  }, [facingMode]);

  const handleScanSuccess = useCallback((decodedText: string) => {
    // Prevent processing the same scan or multiple scans
    if (hasScannedRef.current) return;
    if (lastScannedValueRef.current === decodedText) return;
    
    hasScannedRef.current = true;
    lastScannedValueRef.current = decodedText;
    
    // Stop the scanner immediately to prevent re-scanning
    if (scannerRef.current && isScanning) {
      scannerRef.current.stop().catch(console.error);
      setIsScanning(false);
    }
    
    onScan(decodedText);
  }, [onScan, isScanning]);

  const initializeScanner = async () => {
    try {
      scannerRef.current = new Html5Qrcode('scanner-container', {
        formatsToSupport: SUPPORTED_FORMATS,
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        },
        verbose: false
      });
      await startScanning();
      setHasPermission(true);
    } catch (error) {
      console.error('Failed to initialize scanner:', error);
      setHasPermission(false);
    }
  };

  const startScanning = async () => {
    if (!scannerRef.current) return;

    try {
      await scannerRef.current.start(
        { facingMode },
        {
          fps: 15,
          qrbox: { width: 280, height: 280 },
          aspectRatio: 1.0,
        },
        handleScanSuccess,
        () => {}
      );
      setIsScanning(true);
    } catch (error) {
      console.error('Failed to start scanning:', error);
      setHasPermission(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        if (isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current = null;
        setIsScanning(false);
      } catch (error) {
        console.error('Failed to stop scanner:', error);
        scannerRef.current = null;
        setIsScanning(false);
      }
    }
  };

  const restartWithNewCamera = async () => {
    await stopScanner();
    await startScanning();
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Scanner viewport */}
      <div 
        className={cn(
          "relative aspect-square rounded-2xl overflow-hidden",
          "bg-secondary/50 border-2 border-primary/30",
          "shadow-card",
          isActive && "border-primary shadow-glow"
        )}
      >
        {isActive ? (
          <>
            <div id="scanner-container" className="w-full h-full" />
            
            {/* Scanning overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Corner markers */}
              <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4 border-primary rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4 border-primary rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4 border-primary rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4 border-primary rounded-br-lg" />
              
              {/* Scanning line */}
              <div className="absolute top-4 left-4 right-4 h-1 scanner-line rounded-full" />
            </div>

            {/* Camera switch button */}
            <Button
              variant="glass"
              size="icon"
              className="absolute top-4 right-4 z-10"
              onClick={toggleCamera}
            >
              <SwitchCamera className="h-5 w-5" />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
            <div className="p-6 rounded-full bg-primary/10 animate-pulse-glow">
              <Camera className="w-12 h-12 text-primary" />
            </div>
            <p className="text-muted-foreground text-center">
              Tap the button below to start scanning
            </p>
          </div>
        )}

        {hasPermission === false && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 p-6">
            <CameraOff className="w-12 h-12 text-destructive mb-4" />
            <p className="text-center text-muted-foreground">
              Camera access denied. Please enable camera permissions to scan codes.
            </p>
          </div>
        )}
      </div>

      {/* Control button */}
      <div className="mt-6 flex justify-center">
        <Button
          variant="scanner"
          size="xl"
          onClick={onToggle}
          className="w-full max-w-xs"
        >
          {isActive ? (
            <>
              <CameraOff className="w-5 h-5 mr-2" />
              Stop Scanning
            </>
          ) : (
            <>
              <Camera className="w-5 h-5 mr-2" />
              Start Camera
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
