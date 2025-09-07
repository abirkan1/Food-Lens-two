
import type React from 'react';

// Fix: Centralize IconProps definition to avoid type mismatches.
export type IconProps = React.SVGProps<SVGSVGElement>;

export interface ImageResult {
  imageUrl: string;
  text: string | null;
}

export type EnhancementStyle = 'Vibrant & Bold' | 'Soft & Natural' | 'Dramatic Lighting' | 'Cinematic' | 'Crisp & Clean' | 'Golden Hour';

export interface StyleOption {
  id: EnhancementStyle;
  name: string;
  description: string;
  icon: React.FC<IconProps>;
  bgClass: string;
}

export interface ImageFilter {
  name: string;
  intensity: (value: number) => string; // value is 0-100
}

export interface FilterOption {
  id: string;
  label: string;
  description?: string;
  filter: ImageFilter;
}

export interface AspectRatioPreset {
  id: string;
  label: string;
  description: string;
  aspectRatio: number; // e.g., 1/1, 9/16
  icon: React.FC<IconProps>;
}

export interface GeneratedTextContent {
  menuDescription: string;
  socialMediaCaption: string;
}

export interface BrandingOptions {
  logo: string | null;
  primaryColor: string;
}

export interface User {
  email: string;
}
