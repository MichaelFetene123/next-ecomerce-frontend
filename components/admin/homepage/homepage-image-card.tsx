"use client";

import React, { useRef, useState } from 'react';
import { HomepageImageSlot } from '@/types/homepage';
import { useUpdateHomepageImage } from '@/hooks/admin/use-homepage-images';
import { getImageUrl, cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  UploadCloud,
  Loader2,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';

interface HomepageImageCardProps {
  slot: HomepageImageSlot;
  previewAspectClass?: string;
}

interface EditableCopyFields {
  alt_text: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  primary_cta_label: string;
  secondary_cta_label: string;
}

const TEXTAREA_CLASS =
  'w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30 resize-y';

export function HomepageImageCard({
  slot,
  previewAspectClass = 'aspect-16/10',
}: HomepageImageCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draft, setDraft] = useState<Partial<EditableCopyFields>>({});

  const updateMutation = useUpdateHomepageImage();

  const isBusy = updateMutation.isPending;
  const isHero = slot.section === 'hero';
  const activeSrc = getImageUrl(slot.image_path || slot.default_image_path);

  const values: EditableCopyFields = {
    alt_text: draft.alt_text ?? slot.alt_text ?? '',
    eyebrow: draft.eyebrow ?? slot.eyebrow ?? '',
    title: draft.title ?? slot.title ?? '',
    subtitle: draft.subtitle ?? slot.subtitle ?? '',
    primary_cta_label: draft.primary_cta_label ?? slot.primary_cta_label ?? '',
    secondary_cta_label: draft.secondary_cta_label ?? slot.secondary_cta_label ?? '',
  };

  const hasTextChanges =
    values.alt_text.trim() !== (slot.alt_text ?? '').trim() ||
    (!isHero && values.eyebrow.trim() !== (slot.eyebrow ?? '').trim()) ||
    values.title.trim() !== (slot.title ?? '').trim() ||
    values.subtitle.trim() !== (slot.subtitle ?? '').trim() ||
    (isHero &&
      (values.primary_cta_label.trim() !== (slot.primary_cta_label ?? '').trim() ||
        values.secondary_cta_label.trim() !== (slot.secondary_cta_label ?? '').trim()));

  const updateField = (field: keyof EditableCopyFields, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WEBP, GIF, or SVG).');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        key: slot.key,
        file,
        alt_text: values.alt_text.trim() || slot.alt_text || slot.label,
        ...(isHero
          ? {
              primary_cta_label: values.primary_cta_label.trim(),
              secondary_cta_label: values.secondary_cta_label.trim(),
            }
          : {
              eyebrow: values.eyebrow.trim(),
            }),
        title: values.title.trim(),
        subtitle: values.subtitle.trim(),
      });
      setDraft({});
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.title.trim() || !values.subtitle.trim() || (!isHero && !values.eyebrow.trim())) {
      toast.error(
        isHero
          ? 'Title and description are required.'
          : 'Eyebrow tag, card title, and description are required.'
      );
      return;
    }

    if (isHero && (!values.primary_cta_label.trim() || !values.secondary_cta_label.trim())) {
      toast.error('Both hero button labels are required.');
      return;
    }

    await updateMutation.mutateAsync({
      key: slot.key,
      alt_text: values.alt_text.trim() || values.title.trim(),
      title: values.title.trim(),
      subtitle: values.subtitle.trim(),
      ...(isHero
        ? {
            primary_cta_label: values.primary_cta_label.trim(),
            secondary_cta_label: values.secondary_cta_label.trim(),
          }
        : {
            eyebrow: values.eyebrow.trim(),
          }),
    });
    setDraft({});
  };

  return (
    <Card className="overflow-hidden border border-border bg-card shadow-xs flex flex-col">
      {/* Live Image & Text Overlay Preview + Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!isBusy) {
            handleFile(e.dataTransfer.files?.[0]);
          }
        }}
        className={cn(
          'relative w-full overflow-hidden bg-slate-950 border-b border-border group',
          previewAspectClass
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <img
          src={activeSrc}
          alt={values.alt_text || slot.label}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />

        {/* Status Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
          <Badge
            variant={slot.is_custom ? 'secondary' : 'outline'}
            className={cn(
              'text-[10px] font-bold uppercase tracking-wider shadow-xs',
              slot.is_custom
                ? 'bg-secondary text-secondary-foreground'
                : 'bg-black/60 text-white border-white/25 backdrop-blur-xs'
            )}
          >
            {slot.is_custom ? 'Custom Upload' : 'Default Image'}
          </Badge>

          {slot.has_custom_content && !slot.is_custom && (
            <Badge
              variant="secondary"
              className="text-[10px] font-bold uppercase tracking-wider shadow-xs"
            >
              Custom Copy
            </Badge>
          )}
        </div>

        {/* Live Text Preview */}
        <div className="absolute inset-x-4 bottom-12 sm:bottom-4 sm:right-40 z-10 pointer-events-none space-y-1 text-left">
          {!isHero && (
            <span className="inline-block text-[10px] font-bold tracking-[0.18em] text-secondary uppercase drop-shadow-xs">
              {values.eyebrow}
            </span>
          )}
          <p className="text-sm sm:text-base font-extrabold leading-tight text-white drop-shadow-sm whitespace-pre-line line-clamp-2">
            {values.title}
          </p>
          <p className="text-[11px] text-white/85 line-clamp-2 max-w-xl">
            {values.subtitle}
          </p>
        </div>

        {/* Drag / Uploading Overlay */}
        {(isDragging || isBusy) && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/70 backdrop-blur-xs text-white">
            {isBusy ? (
              <>
                <Loader2 className="w-7 h-7 animate-spin text-secondary" />
                <span className="text-xs font-semibold">Saving changes...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-secondary" />
                <span className="text-xs font-semibold">Drop image to replace</span>
              </>
            )}
          </div>
        )}

        {/* Quick Replace Trigger */}
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            className="h-8 gap-1.5 text-xs font-bold shadow-md cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {slot.is_custom ? 'Replace Image' : 'Upload Image'}
          </Button>
        </div>
      </div>

      {/* Slot Info & Editable Copy Form */}
      <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            {slot.label}
          </h3>
        </div>

        <form onSubmit={handleSaveText} className="space-y-3 pt-1">
          {!isHero && (
            <div className="space-y-1.5">
              <Label htmlFor={`eyebrow_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Eyebrow / Tag *
              </Label>
              <Input
                id={`eyebrow_${slot.key}`}
                value={values.eyebrow}
                onChange={(e) => updateField('eyebrow', e.target.value)}
                placeholder="e.g. CELLULAR RADIANCE"
                disabled={isBusy}
                className="h-8 text-xs"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`title_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {isHero ? 'Title *' : 'Card Title *'}
            </Label>
            {isHero ? (
              <textarea
                id={`title_${slot.key}`}
                rows={2}
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="EMBRACE THE ART OF&#10;TIMELESS BEAUTY"
                disabled={isBusy}
                className={TEXTAREA_CLASS}
              />
            ) : (
              <Input
                id={`title_${slot.key}`}
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. SKINCARE & COSMETICS"
                disabled={isBusy}
                className="h-8 text-xs"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`subtitle_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Description *
            </Label>
            <textarea
              id={`subtitle_${slot.key}`}
              rows={isHero ? 3 : 2}
              value={values.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              placeholder="Describe this highlight or department"
              disabled={isBusy}
              className={TEXTAREA_CLASS}
            />
          </div>

          {isHero && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor={`primary_cta_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Primary Button Label *
                </Label>
                <Input
                  id={`primary_cta_${slot.key}`}
                  value={values.primary_cta_label}
                  onChange={(e) => updateField('primary_cta_label', e.target.value)}
                  placeholder="Explore Beauty Collection"
                  disabled={isBusy}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`secondary_cta_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Secondary Button Label *
                </Label>
                <Input
                  id={`secondary_cta_${slot.key}`}
                  value={values.secondary_cta_label}
                  onChange={(e) => updateField('secondary_cta_label', e.target.value)}
                  placeholder="Beauty Lookbook"
                  disabled={isBusy}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`alt_${slot.key}`} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Image Alt Text
            </Label>
            <Input
              id={`alt_${slot.key}`}
              value={values.alt_text}
              onChange={(e) => updateField('alt_text', e.target.value)}
              placeholder="Describe this image for accessibility & SEO"
              disabled={isBusy}
              className="h-8 text-xs"
            />
          </div>

          <div className="flex items-center justify-end pt-2 border-t border-border/60">
            <Button
              type="submit"
              size="sm"
              variant="default"
              disabled={isBusy || !hasTextChanges}
              className="h-8 px-3.5 text-xs font-semibold gap-1.5"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Save Text
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
