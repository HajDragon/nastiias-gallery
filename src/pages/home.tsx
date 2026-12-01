import { useEffect, useRef, useState } from "react"
import ArtworkHoverCue from "@/components/ArtworkHoverCue"
import FilterBar from "@/components/FilterBar"
import IntroAnimation from "@/components/ui/intro-animation"
import { artworks, categories } from "@/data/artworks"
import { useTranslation } from "@/lib/i18n"
import ThumbPicture, { at as thumbUrl } from "@/components/ThumbPicture"
import type { Artwork } from "@/types/artwork"

// Port of pages/welcome.tsx. Pagination is client-side here: the main project
// pages 18 artworks per request.
const PAGE_SIZE = 18

function FeedCard({
  artwork,
  liked,
  onSelect,
  onLike,
}: {
  artwork: Artwork
  liked: boolean
  onSelect: (artwork: Artwork) => void
  onLike: (artwork: Artwork) => void
}) {
  const { t } = useTranslation()
  const lastTapRef = useRef(0)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const burstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [burstKey, setBurstKey] = useState(0)

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current)
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current)
    }
  }, [])

  const handleTap = () => {
    const now = Date.now()

    // second tap within 300ms = like, cancel the pending open
    if (now - lastTapRef.current < 300) {
      lastTapRef.current = 0
      if (openTimerRef.current) clearTimeout(openTimerRef.current)
      onLike(artwork)
      setBurstKey((key) => key + 1)

      // hard guarantee: heart element is removed exactly 1s after the double-tap
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current)
      burstTimerRef.current = setTimeout(() => setBurstKey(0), 1000)
      return
    }

    lastTapRef.current = now
    openTimerRef.current = setTimeout(() => onSelect(artwork), 300)
  }

  const title = artwork.title || t("artwork.untitled")

  return (
    <article className="relative h-[100dvh] touch-manipulation snap-start snap-always overflow-hidden bg-card">
      <button
        type="button"
        onClick={handleTap}
        className="group/image absolute inset-0 block w-full text-left"
        aria-label={t("welcome.double_tap_to_like", { title })}
      >
        <div className="h-full w-full bg-card">
          <ThumbPicture url={artwork.image_url} alt={artwork.alt_text} className="h-full w-full rounded-lg object-cover" loading="lazy" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#293241]/85 via-[#293241]/30 to-transparent" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 pb-8">
          <div className="min-w-0">
            <h2 className="font-display text-3xl text-[#F0F7FF] drop-shadow-sm">{title}</h2>
            <p className="mt-1.5 text-xs font-semibold tracking-[0.18em] text-[#F0F7FF]/75 uppercase">
              {artwork.category?.name || t("artwork.gallery_piece")}
            </p>
          </div>
          <svg viewBox="0 0 24 24" className={`h-7 w-7 shrink-0 drop-shadow-md ${liked ? "text-destructive" : "text-[#F0F7FF]/40"}`} aria-hidden="true">
            <path
              d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.5l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z"
              fill={liked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <ArtworkHoverCue />

        {burstKey > 0 && (
          <span key={burstKey} className="heart-burst pointer-events-none absolute inset-0 z-20 grid place-items-center" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-40 w-40 drop-shadow-[0_8px_24px_rgba(41,50,65,0.45)]">
              <path
                d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.5l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z"
                fill="#F0F7FF"
                stroke="#293241"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </button>
    </article>
  )
}

export default function Home({ onSelect }: { onSelect: (artwork: Artwork) => void }) {
  const { t } = useTranslation()
  const [activeCategory, setActiveCategory] = useState("")
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [pages, setPages] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const filtered = activeCategory === "" ? artworks : artworks.filter((artwork) => artwork.category?.name === activeCategory)
  const visibleArtworks = filtered.slice(0, pages * PAGE_SIZE)
  const hasMorePages = visibleArtworks.length < filtered.length

  // Reset pagination when the category changes
  useEffect(() => setPages(1), [activeCategory])

  const loadMore = () => {
    if (isLoadingMore || !hasMorePages) return
    setIsLoadingMore(true)
    setTimeout(() => {
      setPages((value) => value + 1)
      setIsLoadingMore(false)
    }, 400)
  }

  const likeArtwork = (artwork: Artwork) => {
    setLikedIds((current) => {
      if (current.has(artwork.id)) return current
      return new Set(current).add(artwork.id)
    })
  }

  return (
    <main id="top">
      <section className="h-[100dvh] overflow-hidden" aria-label={t("welcome.aria_intro")}>
        <IntroAnimation
          items={artworks.slice(0, 12).map((artwork) => ({ image: thumbUrl(artwork.image_url, 400, "webp"), alt: artwork.alt_text }))}
          onSelect={(index) => {
            const artwork = artworks[index]
            if (artwork) onSelect(artwork)
          }}
        />
      </section>

      <section id="art-library" className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12" aria-label={t("welcome.aria_collection")}>
        <h2 className="mb-6 pt-8 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.9] tracking-[-0.045em] sm:mb-8">
          {t("welcome.my")} <span className="text-primary-blue italic">{t("welcome.art_library")}</span>
        </h2>
        <p className="mb-8 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">{t("welcome.intro")}</p>

        <div className="sticky top-0 z-30 -mx-5 bg-background px-5 sm:static sm:z-auto sm:mx-0 sm:px-0">
          <FilterBar active={activeCategory} onChange={setActiveCategory} categories={categories.map((category) => category.name)} />
        </div>

        <p className="mt-2 mb-2 text-center text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase sm:hidden">
          {t("welcome.scroll")}
        </p>

        <div className="h-[100dvh] snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
          {visibleArtworks.map((artwork) => (
            <FeedCard key={artwork.id} artwork={artwork} liked={likedIds.has(artwork.id)} onSelect={onSelect} onLike={likeArtwork} />
          ))}
        </div>

        <div className="hidden grid-cols-1 gap-x-6 gap-y-12 sm:grid lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
          {visibleArtworks.map((artwork, index) => (
            <article key={artwork.id} className="group bg-card">
              <button
                type="button"
                onClick={() => onSelect(artwork)}
                className="group/image relative block w-full cursor-zoom-in overflow-hidden text-left hover:z-10"
                aria-label={t("artwork.open", { title: artwork.title || t("artwork.untitled") })}
              >
                <div className="aspect-[4/5] w-full bg-card">
                  <ThumbPicture
                    url={artwork.image_url}
                    alt={artwork.alt_text}
                    className="h-full w-full rounded-lg object-cover transition-transform duration-700 ease-out group-hover/image:scale-[1.035]"
                    loading={index < 3 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : undefined}
                  />
                </div>
                <span className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full bg-[#EEF3F8]/90 text-xs font-semibold text-[#293241] backdrop-blur-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <ArtworkHoverCue />
              </button>
              <div className="border-t border-border/15 p-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-xl leading-tight tracking-[-0.02em] sm:text-[1.5rem]">{artwork.title || t("artwork.untitled")}</h2>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-primary-blue transition-transform duration-300 group-hover:scale-150" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  {artwork.category?.name || t("artwork.gallery_piece")}
                </p>
              </div>
            </article>
          ))}
        </div>

        {hasMorePages && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={isLoadingMore}
              className="inline-flex items-center gap-2 rounded-full bg-primary-blue px-8 py-3 text-sm font-semibold tracking-[0.1em] text-primary-on-blue uppercase transition-colors hover:bg-primary-blue/90 active:bg-primary-blue/70 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoadingMore ? t("welcome.loading") : t("welcome.load_more")}
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
