import "./globals.css";

export const metadata = {
  title: "Mascot AI — Small mascots. Big personality.",
  description:
    "Meet a collection of hand-drawn, animated characters that blink, bounce, and bring brands to life.",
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
