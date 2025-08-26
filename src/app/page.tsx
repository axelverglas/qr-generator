"use client";

import { QrCodeGenerator } from "@/components/qr-code-generator";
import { Card } from "@/components/ui/card";
import { QrCode } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary rounded-full text-primary-foreground">
              <QrCode size={32} />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Générateur QR Code
            </h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Créez facilement des codes QR personnalisés pour vos URLs, textes,
            emails et plus encore. Simple, rapide et gratuit.
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 shadow-xl border-0 bg-card/50 backdrop-blur-sm">
            <QrCodeGenerator />
          </Card>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-muted-foreground">
          <p className="text-sm">
            Créé avec ❤️ en utilisant Next.js et Tailwind CSS
          </p>
        </footer>
      </div>
    </div>
  );
}
