import {
  DEFAULT_DESCRIPTION,
  DEFAULT_LOCALE,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  TWITTER_HANDLE,
  absoluteUrl,
  buildTitle,
} from "@/config/seo"

export interface SeoProps {
  /** Without the name of the brand, which is added. */
  title?: string
  /** About 150 characters. */
  description?: string
  /** For example "/for-clinics"; the address that search engines keep. */
  path?: string
  /** Shown when the page is shared. */
  image?: string
  type?: "website" | "article"
  /** For pages that search engines leave out. */
  noindex?: boolean
  /** Structured data (JSON-LD). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

/** Title and metadata of a page. React puts these tags into the head by itself. */
export default function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  noindex = false,
  jsonLd,
}: SeoProps) {
  const fullTitle = buildTitle(title)
  const canonical = absoluteUrl(path)
  const ogImage = image ? absoluteUrl(image) : DEFAULT_OG_IMAGE
  const robots = noindex ? "noindex, nofollow" : "index, follow"

  const jsonLdArray = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={DEFAULT_LOCALE} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Structured data */}
      {jsonLdArray.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  )
}
