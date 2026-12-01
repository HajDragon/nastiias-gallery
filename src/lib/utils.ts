import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Unsplash serves any width via ?w=; give thumbnails 400/800 px candidates instead of the 1200 px original.
export function thumbProps(url: string, sizes: string) {
  const at = (w: number) => url.replace("w=1200", `w=${w}`).replace("q=85", "q=75")
  return { src: at(800), srcSet: `${at(400)} 400w, ${at(800)} 800w`, sizes }
}
