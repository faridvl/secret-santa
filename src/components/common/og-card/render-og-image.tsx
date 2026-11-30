import { ImageResponse } from 'next/og';
import { OG_IMAGE_SIZE, OgCard, type OgCardProps } from './og-card';

export function renderOgImage(card: OgCardProps): ImageResponse {
  return new ImageResponse(<OgCard {...card} />, OG_IMAGE_SIZE);
}
