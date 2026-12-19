import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./businesses.css";
import "./enhancements.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
