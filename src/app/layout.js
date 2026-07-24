import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata = {
  title: "ShooraStream — Live Scoring & OBS Overlay Platform",
  description:
    "Real-time live scoring system with OBS overlay integration, ad animations, and multi-match management. Built for streamers and esports operators.",
  keywords: "live scoring, OBS overlay, streaming, esports, scoreboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              fontSize: '0.875rem',
              borderRadius: '0.5rem',
              padding: '12px 16px',
            },
            success: {
              iconTheme: {
                primary: '#6366f1',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
