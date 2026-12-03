"use client";

import React, { useRef, useState } from 'react';
import { HomepageVideoSlot } from '@/types/homepage';
import {
  useDeleteHomepageVideo,
  useUpdateHomepageVideo,
} from '@/hooks/admin/use-homepage-videos';
import { getImageUrl, cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Check,
  Film,
  Image as ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';

interface HomepageVideoCardProps {
  slot: HomepageVideoSlot;
}

const TEXTAREA_CLASS =
  'w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30 resize-y';

export function HomepageVideoCard({ slot }: HomepageVideoCardProps) {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<{ title?: string; description?: string }>({});
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const updateMutation = useUpdateHomepageVideo();
  const deleteVideoMutation = useDeleteHomepageVideo();

  const isBusy = updateMutation.isPending || deleteVideoMutation.isPending;
  const title = draft.title ?? slot.title ?? '';
  const description = draft.description ?? slot.description ?? '';

  const hasTextChanges =
    title.trim() !== (slot.title ?? '').trim() ||
    description.trim() !== (slot.description ?? '').trim();

  const thumbnailSrc = getImageUrl(slot.thumbnail_path || slot.default_thumbnail_path);
  const videoSrc = slot.video_url || (slot.video_path ? getImageUrl(slot.video_path) : null);
  const isCustomThumb =
    Boolean(slot.thumbnail_path) && slot.thumbnail_path !== slot.default_thumbnail_path;

  const handleVideoFile = async (file: File | undefined) => {
    if (!file) return;
    const hasVideoExtension = /\.(mp4|m4v|webm|ogg|ogv|mov|mkv)$/i.test(file.name);
    if (!file.type.startsWith('video/') && !hasVideoExtension) {
      toast.error('Please select a valid video file (MP4, MKV, WEBM, OGG, or MOV).');
      return;
    }
    if (file.size > 1024 * 1024 * 1024) {
      toast.error('Video file must not exceed 1GB.');
      return;
    }

    setUploadProgress(0);
    try {
      await updateMutation.mutateAsync({
        key: slot.key,
        video: file,
        title: title.trim() || slot.title,
        description: description.trim() || slot.description,
        onProgress: setUploadProgress,
      });
      setDraft({});
    } catch {
      // Error toast handled by mutation onError
    } finally {
      setUploadProgress(null);
      if (videoInputRef.current) {
        videoInputRef.current.value = '';
      }
    }
  };

  const handleThumbnailFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WEBP, GIF, or SVG).');
      return;
    }
    if (file.size > 5 * 1024 * 1024 * 1024) {
      toast.error('Thumbnail image must not exceed 5GB.');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        key: slot.key,
        thumbnail: file,
        title: title.trim() || slot.title,
        description: description.trim() || slot.description,
      });
      setDraft({});
    } catch {
      // Error toast handled by mutation onError
    } finally {
      if (thumbnailInputRef.current) {
        thumbnailInputRef.current.value = '';
      }
    }
  };

  const handleSaveText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Video title and description are required.');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        key: slot.key,
        title: title.trim(),
        description: description.trim(),
      });
      setDraft({});
    } catch {
      // Error toast handled by mutation onError
    }
  };

  const handleRemoveVideo = async () => {
    try {
      await deleteVideoMutation.mutateAsync(slot.key);
    } catch {
      // Error toast handled by mutation onError
    }
  };

  return (
    <Card className="overflow-hidden border border-border bg-card shadow-xs flex flex-col">
      {/* Preview Area */}
      <div className="relative w-full overflow-hidden bg-slate-950 border-b border-border aspect-16/9 md:aspect-21/9 max-h-96">
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-matroska,.mp4,.m4v,.webm,.ogg,.ogv,.mov,.mkv"
          className="hidden"
          onChange={(e) => handleVideoFile(e.target.files?.[0])}
        />
        <input
          ref={thumbnailInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => handleThumbnailFile(e.target.files?.[0])}
        />

        {videoSrc ? (
          <video
            key={videoSrc}
            src={videoSrc}
            poster={thumbnailSrc}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              e.currentTarget.defaultPlaybackRate = 1;
              e.currentTarget.playbackRate = 1;
            }}
            onPlay={(e) => {
              e.currentTarget.defaultPlaybackRate = 1;
              if (e.currentTarget.playbackRate !== 1) {
                e.currentTarget.playbackRate = 1;
              }
            }}
            className="h-full w-full object-contain bg-black"
          />
        ) : (
          <>
            <img
              src={thumbnailSrc}
              alt={title || slot.label}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />
            <div className="absolute inset-x-4 bottom-12 sm:bottom-4 sm:right-80 z-10 pointer-events-none space-y-1 text-left">
              <p className="text-sm sm:text-base font-extrabold leading-tight text-white drop-shadow-sm line-clamp-2">
                {title}
              </p>
              <p className="text-[11px] text-white/85 line-clamp-2 max-w-xl">
                {description}
              </p>
            </div>
          </>
        )}

        {/* Status Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 z-10 pointer-events-none">
          <Badge
            variant={slot.has_video ? 'secondary' : 'outline'}
            className={cn(
              'text-[10px] font-bold uppercase tracking-wider shadow-xs',
              slot.has_video
                ? 'bg-secondary text-secondary-foreground'
                : 'bg-black/60 text-white border-white/25 backdrop-blur-xs'
            )}
          >
            {slot.has_video ? 'Video Uploaded' : 'No Video'}
          </Badge>

          <Badge
            variant={isCustomThumb ? 'secondary' : 'outline'}
            className={cn(
              'text-[10px] font-bold uppercase tracking-wider shadow-xs',
              isCustomThumb
                ? 'bg-primary text-primary-foreground'
                : 'bg-black/60 text-white border-white/25 backdrop-blur-xs'
            )}
          >
            {isCustomThumb ? 'Custom Thumbnail' : 'Default Thumbnail'}
          </Badge>
        </div>

        {/* Busy Overlay */}
        {isBusy && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/70 backdrop-blur-xs text-white">
            <Loader2 className="w-7 h-7 animate-spin text-secondary" />
            <span className="text-xs font-semibold">
              {deleteVideoMutation.isPending
                ? 'Removing video...'
                : uploadProgress !== null
                ? uploadProgress >= 95
                  ? 'Optimizing & saving video...'
                  : `Uploading video... ${uploadProgress}%`
                : 'Saving media...'}
            </span>
          </div>
        )}
      </div>

      {/* Controls & Editable Copy Form */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Film className="w-4 h-4 text-muted-foreground shrink-0" />
            {slot.label}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => thumbnailInputRef.current?.click()}
              className="h-8 gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              {isCustomThumb ? 'Replace Thumbnail' : 'Upload Thumbnail'}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={isBusy}
              onClick={() => videoInputRef.current?.click()}
              className="h-8 gap-1.5 text-xs font-bold cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              {slot.has_video ? 'Replace Video' : 'Upload Video'}
            </Button>

            {slot.has_video && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isBusy}
                onClick={handleRemoveVideo}
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Video
              </Button>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveText} className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <Label
              htmlFor={`video_title_${slot.key}`}
              className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Video Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id={`video_title_${slot.key}`}
              value={title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. THE ANATOMY OF RADIANCE & BOTANICAL CARE"
              disabled={isBusy}
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor={`video_desc_${slot.key}`}
              className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Video Description <span className="text-destructive">*</span>
            </Label>
            <textarea
              id={`video_desc_${slot.key}`}
              rows={3}
              value={description}
              onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe this beauty film or lookbook video"
              disabled={isBusy}
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
            <span className="text-[11px] text-muted-foreground">
              Video: MP4, MKV, WEBM, OGG, MOV up to 1GB · Thumbnail: PNG, JPG, WEBP
            </span>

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
