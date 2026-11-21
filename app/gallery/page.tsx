import { GalleryGrid } from "@/components/gallery-grid"

export const metadata = {
  title: "Gallery | The Antiquity Shop",
  description: "Explore a glimpse of the antiques, vintage finds, and curiosities at The Antiquity Shop.",
}

export default function GalleryPage() {
  return (
    <main className="gallery-page">
      <GalleryGrid />
    </main>
  )
}
