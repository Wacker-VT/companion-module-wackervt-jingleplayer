/** Farbe als Zahl (RGB), wie sie Companion in Stilen erwartet. */
export const rgb = (r: number, g: number, b: number): number => ((r & 255) << 16) | ((g & 255) << 8) | (b & 255)
