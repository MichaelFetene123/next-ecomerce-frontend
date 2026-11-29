"use client";

import React, { useState } from 'react';
import { useAdminDashboardMetrics } from '@/hooks/admin/use-admin-dashboard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Settings, ShieldCheck, CheckCircle2, AlertTriangle, Truck } from 'lucide-react';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'payment' | 'shipping'>('general');
  const { data } = useAdminDashboardMetrics();
  const config = data?.config;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Store Settings</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Live runtime storefront configuration, Chapa gateway status, and delivery zone settings.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        {(['general', 'payment', 'shipping'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-colors ${
              activeTab === tab
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            {tab === 'general'
              ? 'Store Information'
              : tab === 'payment'
              ? 'Payment Gateways'
              : 'Delivery & Shipping'}
          </button>
        ))}
      </div>

      {/* Tab 1: General Settings */}
      {activeTab === 'general' && (
        <Card className="border-border bg-card shadow-none rounded-xl">
          <CardHeader className="p-6 pb-4">
            <CardTitle className="text-base font-bold text-foreground">Store Profile</CardTitle>
            <CardDescription className="text-xs">
              Runtime application details managed via backend environment configuration.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="store_name">Store Brand Name</Label>
                <Input
                  id="store_name"
                  value={config?.store_name || 'Wende Cosmetics'}
                  readOnly
                  className="h-9 text-xs rounded-xl bg-muted/40"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="frontend_url">Storefront URL</Label>
                <Input
                  id="frontend_url"
                  value={config?.frontend_url || 'http://localhost:3000'}
                  readOnly
                  className="h-9 text-xs font-mono rounded-xl bg-muted/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Base Currency</Label>
                <Input
                  id="currency"
                  value={config?.currency ? `${config.currency} (Ethiopian Birr)` : 'ETB (Ethiopian Birr)'}
                  readOnly
                  className="h-9 text-xs rounded-xl bg-muted/40"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="timezone">Application Timezone</Label>
                <Input
                  id="timezone"
                  value={config?.timezone || 'UTC'}
                  readOnly
                  className="h-9 text-xs rounded-xl bg-muted/40"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Payment Gateways */}
      {activeTab === 'payment' && (
        <Card className="border-border bg-card shadow-none rounded-xl">
          <CardHeader className="p-6 pb-4 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Chapa Gateway Configuration
              </CardTitle>
              <CardDescription className="text-xs">
                Server-to-server payment checkout, webhook verification, and callback verification.
              </CardDescription>
            </div>
            {config?.chapa_configured ? (
              <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-bold py-0 h-5">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Key Configured
              </Badge>
            ) : (
              <Badge variant="outline" className="text-amber-600 dark:text-amber-400 text-[10px] font-bold py-0 h-5">
                <AlertTriangle className="w-3 h-3 mr-1" /> Key Missing
              </Badge>
            )}
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Base API Endpoint</Label>
                <Input
                  value="https://api.chapa.co/v1"
                  readOnly
                  className="h-9 text-xs font-mono rounded-xl bg-muted/40"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Webhook Callback URI</Label>
                <Input
                  value="/api/webhooks/chapa"
                  readOnly
                  className="h-9 text-xs font-mono rounded-xl bg-muted/40"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  Webhook Signature Verification:{' '}
                  {config?.chapa_webhook_configured ? 'Enabled' : 'Pending Secret'}
                </span>
              </div>
              <p>
                Incoming webhook payloads are authenticated using HMAC SHA-256 against{' '}
                <code className="bg-muted px-1 rounded">x-chapa-signature</code>.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Delivery & Shipping */}
      {activeTab === 'shipping' && (
        <Card className="border-border bg-card shadow-none rounded-xl">
          <CardHeader className="p-6 pb-4">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" /> Delivery Zone & Shipping Policy
            </CardTitle>
            <CardDescription className="text-xs">
              Active delivery service area and shipping pricing applied during checkout.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Service City</Label>
                <Input
                  value={config?.shipping_city || 'Ethiopia / Arba Minch'}
                  readOnly
                  className="h-9 text-xs rounded-xl bg-muted/40"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Standard Local Delivery</Label>
                <Input
                  value="Free (ETB 0.00)"
                  readOnly
                  className="h-9 text-xs rounded-xl bg-muted/40"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
