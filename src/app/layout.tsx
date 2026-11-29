import type { Metadata } from "next";
import "./globals.css";
import { SimulationProvider } from "@/store/simulationStore";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Dijkstra City — Visualisation Algorithmique & Simulation Urbaine",
  description:
    "Laboratoire interactif de visualisation de Dijkstra, Bellman-Ford, tas binaire minimum manuel et simulation urbaine sur Dakar (Master 1 SI — UADB).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0B1120] text-[#EDF3FA] antialiased">
        <SimulationProvider>
          <AppShell>{children}</AppShell>
        </SimulationProvider>
      </body>
    </html>
  );
}
