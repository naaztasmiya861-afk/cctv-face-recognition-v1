import Script from "next/script";
import "./globals.css";

export const metadata = {
  title: "CCTV Historical Facial Recognition & Sighting Search - Prototype v1",
  description: "Enrol personnel, search live camera or uploaded video, and verify every sighting with biometric accuracy.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Script src="/vendor/face-api.js" strategy="beforeInteractive" />
        <Script src="/ort/ort.wasm.min.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
