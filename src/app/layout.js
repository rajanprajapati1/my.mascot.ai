import "./globals.css";

export const metadata = {
  title: "Mascot AI — SVG Preview",
  description:
    "Turn an SVG into an animated mascot. Upload your artwork, place its eyes, and preview its animations.",
  icons: { icon: "/brand/example-mascot.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
