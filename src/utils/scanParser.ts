import { ScanResult } from '@/types/scanner';

export function parseScanResult(rawValue: string): Omit<ScanResult, 'id' | 'timestamp'> {
  const value = rawValue.trim();

  // UPI Payment
  if (value.startsWith('upi://') || value.toLowerCase().includes('upi://pay')) {
    const metadata = parseUPIData(value);
    return {
      type: 'upi',
      rawValue: value,
      displayValue: metadata.pa ? `Pay to: ${metadata.pa}` : 'UPI Payment',
      metadata,
    };
  }

  // WhatsApp
  if (value.includes('wa.me') || value.includes('whatsapp.com') || value.startsWith('whatsapp://')) {
    const phone = extractPhoneFromWhatsApp(value);
    return {
      type: 'whatsapp',
      rawValue: value,
      displayValue: phone ? `WhatsApp: ${phone}` : 'WhatsApp Link',
      metadata: { phone: phone || '' },
    };
  }

  // Telegram
  if (value.includes('t.me') || value.includes('telegram.me') || value.startsWith('tg://')) {
    const username = extractTelegramUsername(value);
    return {
      type: 'telegram',
      rawValue: value,
      displayValue: username ? `Telegram: @${username}` : 'Telegram Link',
      metadata: { username: username || '' },
    };
  }

  // Email
  if (value.startsWith('mailto:') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    const email = value.replace('mailto:', '').split('?')[0];
    return {
      type: 'email',
      rawValue: value,
      displayValue: `Email: ${email}`,
      metadata: { email },
    };
  }

  // Phone
  if (value.startsWith('tel:') || /^\+?[\d\s-]{10,}$/.test(value.replace(/\s/g, ''))) {
    const phone = value.replace('tel:', '').trim();
    return {
      type: 'phone',
      rawValue: value,
      displayValue: `Phone: ${phone}`,
      metadata: { phone },
    };
  }

  // URL
  if (value.startsWith('http://') || value.startsWith('https://') || value.includes('www.')) {
    const url = value.startsWith('http') ? value : `https://${value}`;
    return {
      type: 'url',
      rawValue: value,
      displayValue: new URL(url).hostname,
      metadata: { url },
    };
  }

  // Default: plain text
  return {
    type: 'text',
    rawValue: value,
    displayValue: value.length > 50 ? value.substring(0, 50) + '...' : value,
  };
}

function parseUPIData(upiString: string): Record<string, string> {
  const metadata: Record<string, string> = {};
  try {
    const url = new URL(upiString);
    url.searchParams.forEach((value, key) => {
      metadata[key] = value;
    });
  } catch {
    // Parse manually if URL parsing fails
    const params = upiString.split('?')[1]?.split('&') || [];
    params.forEach(param => {
      const [key, value] = param.split('=');
      if (key && value) {
        metadata[key] = decodeURIComponent(value);
      }
    });
  }
  return metadata;
}

function extractPhoneFromWhatsApp(url: string): string | null {
  const match = url.match(/(?:wa\.me\/|phone=)(\+?\d+)/);
  return match ? match[1] : null;
}

function extractTelegramUsername(url: string): string | null {
  const match = url.match(/(?:t\.me\/|telegram\.me\/)(@?\w+)/);
  return match ? match[1].replace('@', '') : null;
}

export function handleScanAction(result: ScanResult): void {
  switch (result.type) {
    case 'url':
      window.open(result.metadata?.url || result.rawValue, '_blank');
      break;
    case 'upi':
      // Try to open UPI app
      window.location.href = result.rawValue;
      break;
    case 'whatsapp':
      const waUrl = result.rawValue.startsWith('http') 
        ? result.rawValue 
        : `https://wa.me/${result.metadata?.phone}`;
      window.open(waUrl, '_blank');
      break;
    case 'telegram':
      const tgUrl = result.rawValue.startsWith('http') 
        ? result.rawValue 
        : `https://t.me/${result.metadata?.username}`;
      window.open(tgUrl, '_blank');
      break;
    case 'email':
      window.location.href = result.rawValue.startsWith('mailto:') 
        ? result.rawValue 
        : `mailto:${result.rawValue}`;
      break;
    case 'phone':
      window.location.href = result.rawValue.startsWith('tel:') 
        ? result.rawValue 
        : `tel:${result.rawValue}`;
      break;
    default:
      // Copy to clipboard
      navigator.clipboard.writeText(result.rawValue);
      break;
  }
}
