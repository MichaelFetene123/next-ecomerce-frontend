'use client';

import React, { useState } from 'react';
import { ProductImage } from '@/types/catalog';
import { cn, getImageUrl } from '@/lib/utils';
import { Heart } from 'lucide-react';

interface ImageGalleryProps {
  images: ProductImage[];
  title: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, title }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  // Default to placeholder if no images
  const galleryImages = images?.length ? images : [{ id: '1', path: '/placeholder-product.jpg', title }];

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="w-full aspect-square relative rounded-xl overflow-hidden bg-muted border border-border group">
        <img
          src={getImageUrl(galleryImages[activeIndex]?.path)}
          alt={`${title} - view ${activeIndex + 1}`}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="eager"
        />
        <button
          type="button"
          onClick={() => setIsFavorite(!isFavorite)}
          aria-label="Save to Wishlist"
          className="absolute top-4 right-4 w-10 h-10 bg-background/90 backdrop-blur-xs rounded-full flex items-center justify-center border border-border hover:bg-muted transition-colors shadow-xs cursor-pointer z-10"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavorite ? 'text-red-600 fill-red-600' : 'text-foreground'
            }`}
          />
        </button>
      </div>

      {/* Thumbnails */}
      {galleryImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {galleryImages.slice(0, 4).map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'aspect-square bg-muted rounded-lg overflow-hidden border transition-all cursor-pointer p-0',
                activeIndex === idx
                  ? 'border-2 border-primary shadow-xs'
                  : 'border-border hover:border-foreground/40'
              )}
            >
              <img
                src={getImageUrl(img.path)}
                alt={`${title} - thumbnail ${idx + 1}`}
                className="object-cover w-full h-full"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
