import { AtticStories } from "@/components/attic-stories"

export const metadata = {
  title: "Stories From The Attic | The Antiquity Shop",
  description: "Read stories, collecting tips, and vintage inspiration from The Antiquity Shop.",
}

export default function AtticPage() {
  return (
    <main className="attic-page">
      <AtticStories />
    </main>
  )
}
