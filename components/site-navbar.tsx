const links = [
  { label: "Home", href: "/" },
  { label: "The Attic", href: "/attic" },
  { label: "Virtual Tour", href: "/gallery" },
]

export function SiteNavbar() {
  return (
    <header className="site-header">
      <a className="brand-wordmark" href="/" aria-label="The Antiquity Shop home">
        The Antiquity Shop
      </a>
      <nav aria-label="Main navigation">
        {links.map((link) => (
          <a key={link.label} href={link.href}>{link.label}</a>
        ))}
      </nav>
    </header>
  )
}
