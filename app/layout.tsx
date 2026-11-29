import type { Metadata } from "next";
import "./globals.css";
import { Header, Footer } from "@/components/site";
export const metadata: Metadata = { title: "Kartik News | Latest News", description: "Breaking news, local updates and top stories from Kartik News." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><Header/>{children}<Footer/></body></html>; }
