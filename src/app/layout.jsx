import localFont from "next/font/local";
import "./globals.css";
import "../catalog/catalog.css";
import TransitionProvider from "../catalog/TransitionProvider";
import CinematicMenu from "../catalog/CinematicMenu";

const bodoniModa = localFont({
  src: "./fonts/bodoni-moda/bodoni-moda-latin-standard-normal.woff2",
  variable: "--font-bodoni-moda",
  weight: "400 900",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const manrope = localFont({
  src: "./fonts/manrope/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export const metadata = {
  title: "VELVET",
  applicationName: "VELVET",
  icons: { icon: "data:," },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${bodoniModa.variable} ${manrope.variable}`}>
      <body><TransitionProvider><CinematicMenu/>{children}</TransitionProvider></body>
    </html>
  );
}
