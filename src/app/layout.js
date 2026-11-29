import "./globals.css";

export const metadata = {
  title: "Mascot AI — Living brand avatars for AI products",
  description:
    "Turn any SVG, PNG, or WebP logo into an expressive, mouse-aware AI mascot with a normalized rig and production-ready React code.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
