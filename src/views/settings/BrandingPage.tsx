"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Palette, Upload, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface Branding {
  _id?: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  companyName?: string;
  customDomain?: string;
  emailSignature?: string;
}

export default function BrandingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [branding, setBranding] = useState<Branding>({
    primaryColor: "#4ade80",
    secondaryColor: "#22c55e",
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");

  useEffect(() => {
    fetchBranding();
  }, []);

  const fetchBranding = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/branding");
      if (response.ok) {
        const data = await response.json();
        if (data.branding) {
          setBranding(data.branding);
          if (data.branding.logoUrl) {
            setLogoPreview(data.branding.logoUrl);
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch branding:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return;

    try {
      const formData = new FormData();
      formData.append("file", logoFile);

      const response = await fetch("/api/upload/receipt", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setBranding({ ...branding, logoUrl: data.receiptUrl });
        setLogoPreview(data.receiptUrl);
        toast({
          title: "Logo Uploaded",
          description: "Logo has been uploaded successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload logo",
        variant: "destructive",
      });
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await fetch("/api/branding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(branding),
      });

      if (response.ok) {
        toast({
          title: "Branding Updated",
          description: "Your branding settings have been saved.",
        });
        fetchBranding();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to save branding",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save branding",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Custom Branding</h1>
        <p className="text-muted-foreground">
          Customize the appearance and branding of your Xpensio account
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
          <CardDescription>Upload your company logo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {logoPreview && (
            <div className="w-32 h-32 border rounded-md p-2">
              <img
                src={logoPreview}
                alt="Logo preview"
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setLogoFile(file);
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setLogoPreview(reader.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="flex-1"
            />
            <Button onClick={handleLogoUpload} disabled={!logoFile}>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Colors</CardTitle>
          <CardDescription>Customize your brand colors</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="primaryColor"
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, primaryColor: e.target.value })
                  }
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  value={branding.primaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, primaryColor: e.target.value })
                  }
                  placeholder="#4ade80"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="secondaryColor">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="secondaryColor"
                  type="color"
                  value={branding.secondaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, secondaryColor: e.target.value })
                  }
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  value={branding.secondaryColor}
                  onChange={(e) =>
                    setBranding({ ...branding, secondaryColor: e.target.value })
                  }
                  placeholder="#22c55e"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>Add your company details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={branding.companyName || ""}
              onChange={(e) =>
                setBranding({ ...branding, companyName: e.target.value })
              }
              placeholder="Your Company Name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customDomain">Custom Domain</Label>
            <Input
              id="customDomain"
              value={branding.customDomain || ""}
              onChange={(e) =>
                setBranding({ ...branding, customDomain: e.target.value })
              }
              placeholder="app.yourcompany.com"
            />
            <p className="text-xs text-muted-foreground">
              Contact support to configure DNS settings for custom domain
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Signature</CardTitle>
          <CardDescription>Customize email signature for reports</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={branding.emailSignature || ""}
            onChange={(e) =>
              setBranding({ ...branding, emailSignature: e.target.value })
            }
            placeholder="Best regards,&#10;Your Company Name"
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Branding"}
        </Button>
      </div>
    </div>
  );
}



