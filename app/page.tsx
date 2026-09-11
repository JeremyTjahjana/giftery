import Link from "next/link";
import { Star } from "lucide-react";
import HeroScene from "@/components/hero-scene";
import {
  ProductCards,
  ClosingCTA,
  FAQ,
  TextLink,
} from "@/components/ui";
export default function Home() {
  return (
    <>
      <section className="gift-hero" aria-labelledby="hero-title">
        <div className="gift-hero-scene">
          <HeroScene />
        </div>
        <div className="gift-hero-wash" aria-hidden="true" />
        <div className="container gift-hero-foreground">
          <div className="gift-hero-copy">
            <h1 id="hero-title">
              Kecil bentuknya.
              <br />
              Besar <span className="serif-word">artinya.</span>
            </h1>
            <p>
              Pilih satu clicker atau rangkai huruf jadi nama. Coba warna
              favoritmu untuk hadiah yang terasa personal.
            </p>
            <Link className="button" href="/generator">
              Coba desain hadiah
            </Link>
            <p className="hero-preview-note">
              Studio demo · tanpa masuk · desain belum tersimpan.
            </p>
          </div>
        </div>
      </section>
      <section className="section container" id="koleksi" aria-label="Pilihan produk">
        <ProductCards />
      </section>
      <section className="reviews-section container" aria-labelledby="reviews-title">
        <div className="review-heading">
          <h2 id="reviews-title">
            Setelah hadiah<br />berpindah <span className="serif-word">tangan.</span>
          </h2>
        </div>
        <p className="reviews-disclaimer">
          Contoh tampilan ulasan — profil, rating, dan teks di bawah adalah data demo.
        </p>
        <div className="customer-reviews">
          {[
            {
              name: "Nadia", initials: "NA", product: "Puzzle Keycap Custom",
              text: "Aku pilih huruf namanya dan warna favoritnya. Hadiahnya kecil, tapi terasa personal banget.",
              tone: "rose",
            },
            {
              name: "Raka", initials: "RA", product: "Fidget Clicker",
              text: "Suka perpaduan warnanya. Jadi hadiah kecil yang seru buat teman, sekaligus pengingat momen bareng.",
              tone: "blue",
            },
            {
              name: "Dinda", initials: "DI", product: "Puzzle Keycap Custom",
              text: "Senang bisa merangkai nama dengan warna yang beda-beda. Pas buat seseorang yang suka hadiah unik.",
              tone: "sage",
            },
          ].map((review) => (
            <article className="customer-review" key={review.name}>
              <div className="review-stars" role="img" aria-label="Rating contoh: 5 dari 5 bintang">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={17} fill="currentColor" strokeWidth={1.4} aria-hidden="true" />
                ))}
              </div>
              <blockquote>“{review.text}”</blockquote>
              <div className="review-profile">
                <span className={`review-avatar ${review.tone}`} aria-hidden="true">{review.initials}</span>
                <div>
                  <h3>{review.name} <span>· Profil demo</span></h3>
                  <p>{review.product}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section container faq-section">
        <div>
          <h2>
            Masih <br />
            <span className="serif-word">penasaran?</span>
          </h2>
          <TextLink href="/bantuan">Semua pertanyaan</TextLink>
        </div>
        <FAQ full />
      </section>
      <ClosingCTA />
    </>
  );
}
