import type { ImgHTMLAttributes } from "react"

// Unsplash serves any width and format via ?w= and fm=; <picture> lets the browser take the smallest file that fits.
export const at = (url: string, w: number, fm: "webp" | "jpg") =>
  url.replace("w=1200", `w=${w}`).replace("q=85", "q=60").replace("auto=format", `fm=${fm}`)

export default function ThumbPicture({ url, ...img }: { url: string } & ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <picture className="contents">
      <source media="(min-width: 1024px)" srcSet={at(url, 640, "webp")} type="image/webp" />
      <source media="(min-width: 640px)" srcSet={at(url, 480, "webp")} type="image/webp" />
      <source srcSet={at(url, 400, "webp")} type="image/webp" />
      <img src={at(url, 640, "jpg")} {...img} />
    </picture>
  )
}
