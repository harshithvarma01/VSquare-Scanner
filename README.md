# VSquare QR Scanner

VSquare is a single-page React application for scanning QR codes from the camera or uploaded images. Scan results are parsed into actionable items such as opening URLs, launching WhatsApp or Telegram, initiating UPI payments, and copying plain text.

## Getting Started

Make sure you have Node.js (v18 or newer) and npm available.

```sh
# Install dependencies
npm install

# Start the development server
npm run dev

# Build a production bundle
npm run build

# Preview the production build
npm run preview
```

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS with shadcn UI primitives
- html5-qrcode for camera and image QR decoding
- TanStack Query for lightweight client-side state

## Project Structure

```
qr-link-finder-main/
├── public/          # Static assets (favicon, manifest, icons)
├── src/
│   ├── components/  # UI building blocks and scanner views
│   ├── hooks/       # Reusable hooks (toasts, etc.)
│   ├── pages/       # Route-level components
│   ├── types/       # Shared TypeScript types
│   └── utils/       # Helpers like scan parsing
├── index.html       # HTML entry point
├── package.json     # Project metadata and scripts
└── vite.config.ts   # Vite configuration
```

## Features

- Real-time QR scanning using the device camera
- Gallery uploads with QR decoding feedback
- Toast notifications for scan success and history management
- Routing with React Router and neon-inspired Tailwind styling

## Customization Ideas

- Extend `scanParser.ts` to recognize additional QR content types
- Hook in analytics or logging when scans succeed
- Adjust the Tailwind theme for alternative branding palettes

Feel free to adapt the project to your needs and deploy it on any static hosting provider.
