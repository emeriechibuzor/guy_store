"use client"

import { useMemo, useState } from "react"

const categories = ["All", "Vinyl, CDs & DVDs", "Antiques", "Furniture & Decor", "Toys & Games", "Tableware & China", "Sports & Trading Cards", "Jewelry & Clothing", "Books & Comics", "Wall Art"]

const images = [
  { title: "Aisle of vintage records", category: "Vinyl, CDs & DVDs", src: "/images/unsplash-1603048588665-791ca8aea617.jpg", height: "tall" },
  { title: "Collected curiosities", category: "Antiques", src: "/images/unsplash-1577083552431-6e5fd01aa342.jpg", height: "short" },
  { title: "Vintage living room finds", category: "Furniture & Decor", src: "/images/unsplash-1600210492486-724fe5c67fb0.jpg", height: "medium" },
  { title: "A shelf of old books", category: "Books & Comics", src: "/images/unsplash-1507842217343-583bb7270b66.jpg", height: "short" },
  { title: "Porcelain and glassware", category: "Tableware & China", src: "/images/unsplash-1578500494198-246f612d3b3d.jpg", height: "tall" },
  { title: "Classic toys and games", category: "Toys & Games", src: "/gallery/classic-toys.png", height: "medium" },
  { title: "Framed art and decor", category: "Wall Art", src: "/images/unsplash-1579783902614-a3fb3927b6a5.jpg", height: "short" },
  { title: "Antique display cabinet", category: "Antiques", src: "/images/unsplash-1561214115-f2f134cc4912.jpg", height: "medium" },
  { title: "Vintage clothing", category: "Jewelry & Clothing", src: "/images/unsplash-1445205170230-053b83016050.jpg", height: "tall" },
  { title: "Records ready to browse", category: "Vinyl, CDs & DVDs", src: "/images/unsplash-1461360228754-6e81c478b882.jpg", height: "medium" },
  { title: "Collected furniture", category: "Furniture & Decor", src: "/images/unsplash-1538688423619-a81d3f23454b.jpg", height: "short" },
  { title: "Vintage finds and keepsakes", category: "Antiques", src: "/images/unsplash-1490312278390-ab64016e0aa9.jpg", height: "medium" },
  { title: "Crate-digging through records", category: "Vinyl, CDs & DVDs", src: "/images/unsplash-1539375665275-f9de415ef9ac.jpg", height: "short" },
  { title: "Classic album collection", category: "Vinyl, CDs & DVDs", src: "/images/unsplash-1493225457124-a3eb161ffa5f.jpg", height: "medium" },
  { title: "A closer look at antique details", category: "Antiques", src: "/images/unsplash-1577083552431-6e5fd01aa342.jpg", height: "tall" },
  { title: "Timeless treasures on display", category: "Antiques", src: "/images/unsplash-1561214115-f2f134cc4912.jpg", height: "short" },
  { title: "Warm vintage interiors", category: "Furniture & Decor", src: "/images/unsplash-1616486338812-3dadae4b4ace.jpg", height: "tall" },
  { title: "Characterful home accents", category: "Furniture & Decor", src: "/images/unsplash-1618221195710-dd6b41faaea6.jpg", height: "medium" },
  { title: "Toys and games for every generation", category: "Toys & Games", src: "/gallery/classic-toys.png", height: "tall" },
  { title: "A colorful collection of playthings", category: "Toys & Games", src: "/images/unsplash-1599623560574-39d485900c95.jpg", height: "short" },
  { title: "China cabinet treasures", category: "Tableware & China", src: "/images/unsplash-1578749556568-bc2c40e68b61.jpg", height: "medium" },
  { title: "Decorative plates and ceramics", category: "Tableware & China", src: "/images/unsplash-1493106641515-6b5631de4bb9.jpg", height: "short" },
  { title: "Trading cards and collectibles", category: "Sports & Trading Cards", src: "/images/unsplash-1612036782180-6f0b6cd846fe.jpg", height: "medium" },
  { title: "A collector's favorite finds", category: "Sports & Trading Cards", src: "/gallery/collectible-cards.png", height: "tall" },
  { title: "Vintage accessories and style", category: "Jewelry & Clothing", src: "/images/unsplash-1515562141207-7a88fb7ce338.jpg", height: "medium" },
  { title: "One-of-a-kind jewelry finds", category: "Jewelry & Clothing", src: "/images/unsplash-1611652022419-a9419f74343d.jpg", height: "short" },
  { title: "Books with stories to tell", category: "Books & Comics", src: "/images/unsplash-1512820790803-83ca734da794.jpg", height: "medium" },
  { title: "A stack of vintage reading", category: "Books & Comics", src: "/images/unsplash-1544947950-fa07a98d237f.jpg", height: "tall" },
  { title: "Art for every wall", category: "Wall Art", src: "/images/unsplash-1579783902614-a3fb3927b6a5.jpg", height: "short" },
  { title: "Framed works and gallery finds", category: "Wall Art", src: "/images/unsplash-1577083552431-6e5fd01aa342.jpg", height: "medium" },
  { title: "Spinning vintage vinyl", category: "Vinyl, CDs & DVDs", src: "/gallery/vinyl-set.png", height: "medium", crop: 0 },
  { title: "Browsing the record shelves", category: "Vinyl, CDs & DVDs", src: "/gallery/vinyl-set.png", height: "tall", crop: 1 },
  { title: "Retro record sleeves", category: "Vinyl, CDs & DVDs", src: "/gallery/vinyl-set.png", height: "short", crop: 2 },
  { title: "Vintage CDs and cassettes", category: "Vinyl, CDs & DVDs", src: "/gallery/vinyl-set.png", height: "medium", crop: 3 },
  { title: "An antique clock and curios", category: "Antiques", src: "/gallery/antiques-set.png", height: "tall", crop: 0 },
  { title: "Treasures in the glass cabinet", category: "Antiques", src: "/gallery/antiques-set.png", height: "medium", crop: 1 },
  { title: "Mechanical collectibles", category: "Antiques", src: "/gallery/antiques-set.png", height: "short", crop: 2 },
  { title: "A corner of the antique barn", category: "Antiques", src: "/gallery/antiques-set.png", height: "medium", crop: 3 },
  { title: "A vintage wooden armchair", category: "Furniture & Decor", src: "/gallery/furniture-set.png", height: "medium", crop: 0 },
  { title: "Antique sideboard and lamp", category: "Furniture & Decor", src: "/gallery/furniture-set.png", height: "tall", crop: 1 },
  { title: "Collected decor in the barn", category: "Furniture & Decor", src: "/gallery/furniture-set.png", height: "short", crop: 2 },
  { title: "Carved furniture details", category: "Furniture & Decor", src: "/gallery/furniture-set.png", height: "medium", crop: 3 },
  { title: "Tin robots and toy cars", category: "Toys & Games", src: "/gallery/toys-set.png", height: "tall", crop: 0 },
  { title: "Classic board games", category: "Toys & Games", src: "/gallery/toys-set.png", height: "medium", crop: 1 },
  { title: "Wooden trains and blocks", category: "Toys & Games", src: "/gallery/toys-set.png", height: "short", crop: 2 },
  { title: "Dolls and figures on display", category: "Toys & Games", src: "/gallery/toys-set.png", height: "medium", crop: 3 },
  { title: "A set of vintage teacups", category: "Tableware & China", src: "/gallery/china-set.png", height: "medium", crop: 0 },
  { title: "Colorful china plates", category: "Tableware & China", src: "/gallery/china-set.png", height: "tall", crop: 1 },
  { title: "Crystal and serving pieces", category: "Tableware & China", src: "/gallery/china-set.png", height: "short", crop: 2 },
  { title: "An ornate ceramic bowl", category: "Tableware & China", src: "/gallery/china-set.png", height: "medium", crop: 3 },
  { title: "Vintage baseball cards", category: "Sports & Trading Cards", src: "/gallery/cards-set.png", height: "tall", crop: 0 },
  { title: "Trading cards from the collection", category: "Sports & Trading Cards", src: "/gallery/cards-set.png", height: "medium", crop: 1 },
  { title: "Sports memorabilia in the case", category: "Sports & Trading Cards", src: "/gallery/cards-set.png", height: "short", crop: 2 },
  { title: "An open collector's card album", category: "Sports & Trading Cards", src: "/gallery/cards-set.png", height: "medium", crop: 3 },
  { title: "Vintage brooches and necklaces", category: "Jewelry & Clothing", src: "/gallery/jewelry-set.png", height: "medium", crop: 0 },
  { title: "Antique rings on display", category: "Jewelry & Clothing", src: "/gallery/jewelry-set.png", height: "tall", crop: 1 },
  { title: "Colorful vintage clothing", category: "Jewelry & Clothing", src: "/gallery/jewelry-set.png", height: "short", crop: 2 },
  { title: "Classic scarves and accessories", category: "Jewelry & Clothing", src: "/gallery/jewelry-set.png", height: "medium", crop: 3 },
  { title: "Old leather-bound books", category: "Books & Comics", src: "/gallery/books-set.png", height: "tall", crop: 0 },
  { title: "Vintage comics on the shelf", category: "Books & Comics", src: "/gallery/books-set.png", height: "medium", crop: 1 },
  { title: "Magazines and paper finds", category: "Books & Comics", src: "/gallery/books-set.png", height: "short", crop: 2 },
  { title: "A well-loved bookshop shelf", category: "Books & Comics", src: "/gallery/books-set.png", height: "medium", crop: 3 },
  { title: "A framed vintage landscape", category: "Wall Art", src: "/gallery/wall-art-set.png", height: "medium", crop: 0 },
  { title: "An ornate portrait frame", category: "Wall Art", src: "/gallery/wall-art-set.png", height: "tall", crop: 1 },
  { title: "An eclectic gallery wall", category: "Wall Art", src: "/gallery/wall-art-set.png", height: "short", crop: 2 },
  { title: "Framed prints at the market", category: "Wall Art", src: "/gallery/wall-art-set.png", height: "medium", crop: 3 },
]

export function GalleryGrid() {
  const [selected, setSelected] = useState("All")
  const visibleImages = useMemo(() => selected === "All" ? images : images.filter((image) => image.category === selected), [selected])

  return (
    <section className="gallery-content" aria-labelledby="gallery-title">
      <h1 className="section-title" id="gallery-title">Gallery</h1>
      <p className="gallery-intro">Step inside our century-old barn and explore a world of antiques, vintage finds, and curiosities. Here&apos;s a small glimpse of the treasures waiting to be discovered.</p>
      <div className="gallery-filters" role="group" aria-label="Filter gallery by category">
        {categories.map((category) => (
          <button key={category} type="button" className={selected === category ? "gallery-filter is-active" : "gallery-filter"} aria-pressed={selected === category} onClick={() => setSelected(category)}>{category}</button>
        ))}
      </div>
      <div className="gallery-columns" aria-live="polite">
        {visibleImages.map((image) => {
          const imageSrc = image.crop === undefined
            ? image.src
            : `${image.src.replace("/gallery/", "/gallery/crops/").replace(".png", `-${image.crop}.jpg`)}?v=2`

          return (
            <figure className="gallery-card" key={image.title}>
              <img className={`gallery-photo gallery-photo-${image.height}`} src={imageSrc} alt={image.title} loading="lazy" />
              <figcaption>{image.title}</figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
