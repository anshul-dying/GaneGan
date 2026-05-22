import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Player from "@/components/Player";
import MobileHeader from "@/components/MobileHeader";
import Providers from "@/components/Providers";
import { QueueContainer } from "@/components/QueueContainer";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RIZZIFY - High Aura Music Player 🗿",
  description: "Spotify-like music player with certified rizz and maximum skibidi factor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.className, "bg-black text-white overflow-hidden")}>
        <Providers>
          <div className="flex h-screen w-full flex-col">
            <MobileHeader />
            <div className="flex flex-1 overflow-hidden">
              <Sidebar />
              <main className="flex-1 overflow-y-auto bg-gradient-to-b from-zinc-800 to-black p-4 md:p-6 pb-32 md:pb-24 relative">
                {children}
              </main>
              <QueueContainer />
            </div>
            <div className="fixed bottom-6 left-4 lg:left-[280px] right-4 z-50">
              <Player />
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
