"use client";

import Image from "next/image";
import { useState } from "react";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div className="flex flex-col gap-4 lg:flex-row-reverse">
      <div className="relative aspect-[4/5] lg:aspect-square w-full flex-1 overflow-hidden rounded-3xl bg-gray-100">
        <Image
          src={activeImage}
          alt={productName}
          fill
          className="object-cover"
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto lg:flex-col lg:w-28 scrollbar-hide shrink-0 pb-2 lg:pb-0">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveImage(img)}
              className={`relative aspect-[4/5] lg:aspect-square w-24 lg:w-full flex-shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                activeImage === img ? "border-black" : "border-transparent hover:border-gray-300"
              }`}
            >
              <Image src={img} alt={`${productName} thumbnail ${index + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
