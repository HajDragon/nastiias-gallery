import { useTranslation } from "@/lib/i18n"

interface FilterBarProps {
  /** Active category name; empty string means "All". */
  active: string
  onChange: (category: string) => void
  /** Category names without the leading "All" entry. */
  categories: string[]
}

export default function FilterBar({ active, onChange, categories }: FilterBarProps) {
  const { t } = useTranslation()
  const allLabel = t("common.all")

  return (
    <div className="mb-10 border-y border-border/15 py-3 sm:mb-12">
      <div
        className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label={t("gallery.filter_aria")}
      >
        {[allLabel, ...categories].map((category) => {
          const isAll = category === allLabel
          const isActive = isAll ? active === "" : active === category

          return (
            <button
              key={category}
              type="button"
              onClick={() => onChange(isAll ? "" : category)}
              className={`shrink-0 inline-flex min-h-11 items-center rounded-full border px-4 text-xs font-semibold tracking-[0.15em] uppercase transition-colors sm:text-xs ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/20 text-foreground hover:border-primary-blue hover:bg-accent"
              }`}
              aria-pressed={isActive}
            >
              {category}
            </button>
          )
        })}
      </div>
    </div>
  )
}
