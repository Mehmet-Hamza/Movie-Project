import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import  Header  from "../components/page.jsx"
import 'bootstrap/dist/css/bootstrap.min.css';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Göreli adresleri (canonical, og:url) tam adrese çevirmek için sitenin ana adresi.
  // Siteyi yayına alınca burayı gerçek alan adınla değiştir.
  metadataBase: new URL("http://localhost:3000"),
  title: {
    // Alt sayfalar sadece kendi adını verir, sonuna " | Movie Project" eklenir
    template: "%s | Movie Project",
    default: "Movie Project - Film Listesi, Puanlar ve Yorumlar",
  },
  description: "Filmleri keşfet, puanla, yorum yap ve izleme listeni oluştur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        {children}</body>
    </html>
  );
}
