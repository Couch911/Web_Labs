export const IMAGE_WIDTHS = [320, 480, 640, 960] as const;
export const WIDE_IMAGE_WIDTHS = [960, 1440] as const;
export const SQUARE_IMAGE_WIDTHS = [480, 720] as const;

export const CARD_SIZES =
  '(width >= 64rem) 20rem, (width >= 40rem) 50vw, 100vw';

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${String(width)}.webp`;
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths
    .map((width) => `${buildImagePath(id, width)} ${String(width)}w`)
    .join(', ');
}

export function buildVariantPath(
  id: string,
  variant: 'wide' | 'square',
  width: number,
): string {
  return `images/${encodeURIComponent(id)}-${variant}-${String(width)}.webp`;
}

export function buildVariantSrcset(
  id: string,
  variant: 'wide' | 'square',
  widths: readonly number[],
): string {
  return widths
    .map((width) => `${buildVariantPath(id, variant, width)} ${String(width)}w`)
    .join(', ');
}
