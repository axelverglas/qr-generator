"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Download,
  Copy,
  Check,
  Link,
  Mail,
  Phone,
  MessageSquare,
} from "lucide-react";

type QRType = "url" | "text" | "email" | "phone" | "sms";

interface QROptions {
  width: number;
  margin: number;
  color: {
    dark: string;
    light: string;
  };
}

export function QrCodeGenerator() {
  const [inputText, setInputText] = useState("");
  const [qrType, setQrType] = useState<QRType>("url");
  const [qrDataURL, setQrDataURL] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [options, setOptions] = useState<QROptions>({
    width: 256,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const qrTypes = [
    {
      id: "url",
      label: "URL/Lien",
      icon: Link,
      placeholder: "https://exemple.com",
    },
    {
      id: "text",
      label: "Texte",
      icon: MessageSquare,
      placeholder: "Votre texte ici...",
    },
    {
      id: "email",
      label: "Email",
      icon: Mail,
      placeholder: "exemple@email.com",
    },
    {
      id: "phone",
      label: "Téléphone",
      icon: Phone,
      placeholder: "+33 6 12 34 56 78",
    },
    {
      id: "sms",
      label: "SMS",
      icon: MessageSquare,
      placeholder: "+33612345678:Votre message",
    },
  ];

  const formatInput = (text: string, type: QRType): string => {
    switch (type) {
      case "email":
        return text.includes("@") ? `mailto:${text}` : text;
      case "phone":
        return text.startsWith("tel:") ? text : `tel:${text}`;
      case "sms":
        const [phone, message] = text.split(":");
        return phone && message
          ? `sms:${phone}?body=${encodeURIComponent(message)}`
          : text;
      default:
        return text;
    }
  };

  const generateQRCode = async () => {
    if (!inputText.trim()) {
      setQrDataURL("");
      return;
    }

    setIsGenerating(true);
    try {
      const formattedText = formatInput(inputText, qrType);
      const dataURL = await QRCode.toDataURL(formattedText, {
        width: options.width,
        margin: options.margin,
        color: options.color,
        errorCorrectionLevel: "M",
      });
      setQrDataURL(dataURL);
    } catch (error) {
      console.error("Erreur lors de la génération du QR code:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrDataURL) return;

    const link = document.createElement("a");
    link.download = `qrcode-${Date.now()}.png`;
    link.href = qrDataURL;
    link.click();
  };

  const copyToClipboard = async () => {
    if (!qrDataURL) return;

    try {
      const response = await fetch(qrDataURL);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Erreur lors de la copie:", error);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      generateQRCode();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [inputText, qrType, options]);

  return (
    <div className="space-y-8">
      {/* Type Selection */}
      <div className="space-y-4">
        <Label className="text-lg font-semibold">Type de contenu</Label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {qrTypes.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => {
                  setQrType(type.id as QRType);
                  setInputText("");
                }}
                className={`p-4 rounded-lg border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                  qrType === type.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <Icon size={24} />
                <span className="text-sm font-medium">{type.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare size={20} />
                Contenu du QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {qrType === "text" ? (
                <div className="space-y-2">
                  <Label htmlFor="text-input">Texte</Label>
                  <Textarea
                    id="text-input"
                    placeholder={
                      qrTypes.find((t) => t.id === qrType)?.placeholder
                    }
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="min-h-[100px] resize-none"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="content-input">
                    {qrTypes.find((t) => t.id === qrType)?.label}
                  </Label>
                  <Input
                    id="content-input"
                    type={
                      qrType === "email"
                        ? "email"
                        : qrType === "phone"
                        ? "tel"
                        : "text"
                    }
                    placeholder={
                      qrTypes.find((t) => t.id === qrType)?.placeholder
                    }
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Options Section */}
          <Card>
            <CardHeader>
              <CardTitle>Options de personnalisation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="size">Taille ({options.width}px)</Label>
                  <Input
                    id="size"
                    type="range"
                    min="128"
                    max="512"
                    step="32"
                    value={options.width}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        width: parseInt(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="margin">Marge ({options.margin})</Label>
                  <Input
                    id="margin"
                    type="range"
                    min="0"
                    max="8"
                    step="1"
                    value={options.margin}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        margin: parseInt(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dark-color">Couleur foncée</Label>
                  <Input
                    id="dark-color"
                    type="color"
                    value={options.color.dark}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        color: { ...prev.color, dark: e.target.value },
                      }))
                    }
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="light-color">Couleur claire</Label>
                  <Input
                    id="light-color"
                    type="color"
                    value={options.color.light}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        color: { ...prev.color, light: e.target.value },
                      }))
                    }
                    className="h-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* QR Code Display Section */}
        <div className="space-y-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>QR Code généré</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-6">
                {qrDataURL ? (
                  <>
                    <div className="p-4 bg-white rounded-lg shadow-sm border">
                      <img
                        src={qrDataURL}
                        alt="QR Code généré"
                        className="max-w-full h-auto"
                        style={{ width: Math.min(options.width, 300) }}
                      />
                    </div>

                    <div className="flex gap-3 w-full">
                      <Button
                        onClick={downloadQRCode}
                        className="flex-1"
                        size="lg"
                      >
                        <Download size={20} className="mr-2" />
                        Télécharger
                      </Button>

                      <Button
                        onClick={copyToClipboard}
                        variant="outline"
                        size="lg"
                        className="flex-1"
                      >
                        {copied ? (
                          <>
                            <Check size={20} className="mr-2 text-green-500" />
                            Copié !
                          </>
                        ) : (
                          <>
                            <Copy size={20} className="mr-2" />
                            Copier
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border-2 border-dashed border-border rounded-lg w-full">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        <p>Génération en cours...</p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <MessageSquare
                          size={48}
                          className="mx-auto mb-4 opacity-50"
                        />
                        <p className="text-lg font-medium">
                          Saisissez du contenu
                        </p>
                        <p className="text-sm">Votre QR code apparaîtra ici</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
