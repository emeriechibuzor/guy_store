import Image from "next/image"

const stories = [
  {
    title: "Vintage Decor Trends: Pieces Making a Major Comeback in 2026",
    description: "There’s a quiet revolution happening in how people are decorating their homes, and it has nothing to do with whatever is trending at big box stores. Across design studios, social media, and antique markets, timeless pieces are finding a new place in modern homes.",
    image: "/gallery/attic-decor.png",
    alt: "Carved vintage mirror and console table in a warmly styled room",
  },
  {
    title: "Should You Open Old Sports Card Packs? (Or Keep Them Sealed for Value)",
    description: "This one comes up all the time. Someone brings in a box of old sports card packs (wax packs), or they find some buried in a closet, and they just…",
    image: "/images/baseball-cards-1923.png",
    alt: "An uncut strip of three 1923 baseball cards from the Metropolitan Museum of Art collection",
  },
  {
    title: "I Inherited a Collection: Now What?",
    description: "So, someone left you a collection of stuff. Maybe it was your Dad’s coin collection, your Aunt’s Royal Doulton figurines, a basement full of comics, records, plates, tea cups… you…",
    image: "/gallery/attic-comics.png",
    alt: "A colorful assortment of vintage comic books and illustrated magazines",
  },
  {
    title: "When Is a “Rare” Item Actually Rare?",
    description: "Understanding true scarcity in collectibles. Walk through any antique market or scroll through any auction listing, and you’ll encounter the word “rare” dozens of times before lunch. It’s the most…",
    image: "/gallery/attic-rare.png",
    alt: "Antique bookshelf filled with old books, glassware, and collectibles",
  },
]

export function AtticStories() {
  return (
    <section className="attic-page-content" aria-labelledby="attic-page-title">
      <h1 id="attic-page-title">Stories From The Attic</h1>
      <div className="attic-story-grid">
        {stories.map((story) => (
          <article className="attic-story-card" key={story.title}>
            <Image src={story.image} alt={story.alt} width={700} height={520} />
            <h2>{story.title}</h2>
            <p>{story.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
