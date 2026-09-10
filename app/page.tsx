import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  Box,
  MousePointer2,
  Sparkles,
} from "lucide-react";
import KeyScene from "@/components/key-scene";
import {
  Eyebrow,
  ProductCards,
  ClosingCTA,
  FAQ,
  TextLink,
  KeyArt,
} from "@/components/ui";
export default function Home() {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <Eyebrow>BUKAN SEKADAR HADIAH</Eyebrow>
          <h1>
            Kecil bentuknya.
            <br />
            Besar{" "}
            <span className="serif-word">
              artinya.
              <svg viewBox="0 0 290 20" aria-hidden="true">
                <path d="M3 14 Q135 -3 284 10" />
              </svg>
            </span>
          </h1>
          <p>
            Hadiah personal, clicker penuh warna, dan kualitas
            <br className="desktop-break" /> yang bikin kamu ingin kasih satu
            lagi.
          </p>
          <div className="hero-buttons">
            <Link className="button" href="/masuk">
              Bikin hadiahmu <ArrowUpRight size={19} />
            </Link>
            <Link className="button outline" href="/generator">
              Lihat koleksi <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-note">
            <div className="mini-keys">
              <span>G</span>
              <span>I</span>
              <span>F</span>
              <span>T</span>
            </div>
            <div>
              <strong>Personal buat kamu.</strong>
              <span>Spesial buat yang kamu sayang.</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-halo" />
          <span className="hero-star star-one">✳</span>
          <span className="hero-star star-two">✧</span>
          <div className="floating-note">
            <span className="note-dot" /> LITTLE CLICKS, BIG FEELINGS
          </div>
          <KeyScene />
          <div className="hero-caption">
            <span className="caption-line" />
            <span>
              Dibuat personal.
              <br />
              <strong>Dikasih dengan hati.</strong>
            </span>
            <Heart size={21} />
          </div>
          <span className="scene-hint">
            <MousePointer2 size={13} /> 3D, with a little personality
          </span>
        </div>
      </section>
      <div className="value-strip">
        <div className="container">
          <span>
            <GiftIcon />
            Hadiah yang lebih personal
          </span>
          <i />
          <span>
            <MousePointer2 size={17} />
            Satu klik, sedikit bahagia
          </span>
          <i />
          <span>
            <Box size={18} />
            Dibuat dengan perhatian
          </span>
          <i />
          <span>
            <Heart size={18} />
            Untuk setiap cerita
          </span>
        </div>
      </div>
      <section className="section container" id="koleksi">
        <div className="section-heading">
          <div>
            <Eyebrow>PILIH KREASIMU</Eyebrow>
            <h2>
              Dua cara untuk
              <br />
              bikin mereka <span className="serif-word">senyum.</span>
            </h2>
          </div>
          <div className="section-aside">
            <p>
              Dari satu klik kecil sampai nama yang berarti.
              <br />
              Kamu pilih, kamu buat jadi personal.
            </p>
            <TextLink href="/generator">Jelajahi semua kreasi</TextLink>
          </div>
        </div>
        <ProductCards />
      </section>
      <section className="story-section container">
        <div className="story-art">
          <KeyArt word="HI" variant="mint" />
          <div className="quality-stamp">
            SMALL DETAILS
            <br />
            <span>big difference.</span>
          </div>
        </div>
        <div className="story-copy">
          <Eyebrow>DETAIL KECIL, RASA YANG BEDA</Eyebrow>
          <h2>
            Bukan cuma lucu.
            <br />
            Ada rasa di setiap <span className="serif-word">klik.</span>
          </h2>
          <p>
            Warna favorit, huruf pertama namanya, atau bentuk yang mengingatkan
            kamu sama dia. Kami percaya hadiah paling berkesan adalah yang
            terasa personal.
          </p>
          <div className="quality-row">
            <span>01</span>
            <div>
              <h4>Karakter di setiap warna</h4>
              <p>Paduan kecil yang bikin hadiah terasa kamu banget.</p>
            </div>
          </div>
          <div className="quality-row">
            <span>02</span>
            <div>
              <h4>Kualitas yang bisa kamu lihat dekat</h4>
              <p>Kenali detail produk aslinya di koleksi toko kami.</p>
            </div>
          </div>
          <a
            href="https://shopee.co.id/gifteryart"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Lihat produk di Shopee <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
      <section className="section container">
        <div className="center-heading">
          <Eyebrow>UNTUK MOMEN YANG BERARTI</Eyebrow>
          <h2>
            Selalu ada alasan
            <br />
            untuk kasih <span className="serif-word">hadiah.</span>
          </h2>
        </div>
        <div className="occasion-grid">
          <Link href="/generator" className="occasion-card">
            <span>01 / ORANG TERSAYANG</span>
            <div className="occasion-symbol">♡</div>
            <h3>“Aku ingat kamu.”</h3>
            <p>Nggak harus nunggu hari spesial.</p>
            <ArrowUpRight />
          </Link>
          <Link href="/generator" className="occasion-card">
            <span>02 / SAHABAT</span>
            <div className="occasion-symbol">✳</div>
            <h3>Kecil, tapi kita banget.</h3>
            <p>Buat teman yang bikin hari lebih seru.</p>
            <ArrowUpRight />
          </Link>
          <div className="occasion-card">
            <span>03 / MOMEN BERSAMA</span>
            <div className="occasion-symbol">✧</div>
            <h3>Kenangan untuk dibawa.</h3>
            <p>Ide hadiah untuk acara dan momen kamu.</p>
            <span className="coming-label">Koleksi acara segera hadir</span>
          </div>
        </div>
      </section>
      <section className="how-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>DARI IDE JADI HADIAH</Eyebrow>
              <h2>
                Personal itu <span className="serif-word">simpel.</span>
              </h2>
            </div>
            <TextLink href="/cara-pesan">Lihat cara pesan</TextLink>
          </div>
          <div className="steps-grid">
            {[
              [
                "01",
                "Pilih kesukaanmu",
                "Clicker atau puzzle keycap? Mulai dari yang kamu suka.",
              ],
              [
                "02",
                "Kasih sentuhan kamu",
                "Pilih warna dan huruf yang punya cerita.",
              ],
              [
                "03",
                "Simpan & kirim kodenya",
                "Pesan melalui toko dengan kode desainmu.",
              ],
            ].map(([n, t, d]) => (
              <div key={n}>
                <span className="step-number">
                  {n}
                  <ArrowRight size={22} />
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <p className="subtle-note">
            Generator masih dalam tahap preview. Kamu bisa melihat produk yang
            tersedia di Shopee.
          </p>
        </div>
      </section>
      <section className="section container faq-section">
        <div>
          <Eyebrow>SEBELUM KAMU MULAI</Eyebrow>
          <h2>
            Masih <br />
            <span className="serif-word">penasaran?</span>
          </h2>
          <TextLink href="/bantuan">Semua pertanyaan</TextLink>
        </div>
        <FAQ />
      </section>
      <ClosingCTA />
    </>
  );
}
function GiftIcon() {
  return <Sparkles size={18} />;
}
