"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Copy,
  Check,
  Plus,
  RotateCcw,
  Search,
  Box,
} from "lucide-react";
import KeyScene from "./key-scene";
import dynamic from "next/dynamic";
import { DemoNotice, KeyArt, Eyebrow } from "./ui";
import { designs, rupiah } from "@/lib/demo";

const FidgetMaker = dynamic(() => import("./fidget-maker").then(module => module.FidgetMaker));

export function EditorPreview({ puzzle }: { puzzle: boolean }) {
  return puzzle ? <OriginalEditorPreview puzzle /> : <FidgetMaker />;
}

function OriginalEditorPreview({ puzzle }: { puzzle: boolean }) {
  const [word, setWord] = useState("GIFT");
  const [keyCount, setKeyCount] = useState(4);
  const [color, setColor] = useState("");
  const [message, setMessage] = useState(false);
  const [viewVersion, setViewVersion] = useState(0);
  const palette = [
    ["#548eea", "Biru"],
    ["#efa4b8", "Pink"],
    ["#ad8ce8", "Ungu"],
    ["#6ac5b1", "Mint"],
    ["#f1cb76", "Kuning"],
  ];
  return (
    <>
      <DemoNotice>Preview desain · Belum tersimpan atau siap cetak.</DemoNotice>
      <div className="editor-grid">
        <div className="preview-panel clicker-workspace">
          <div className="preview-top">
            <span>Preview 3D</span>
            <button
              className="icon-button"
              aria-label="Reset preview"
              onClick={() => {
                setViewVersion((v) => v + 1);
                setWord("GIFT");
                setKeyCount(4);
                setColor("");
              }}
            >
              <RotateCcw size={14} />
            </button>
          </div>
          <KeyScene
            key={viewVersion}
            interactive
            word={puzzle ? word.padEnd(keyCount, " ") : "G"}
            single={!puzzle}
            color={color || undefined}
          />
          <div className="preview-bottom">
            Seret: putar · Scroll / cubit: zoom · Klik kanan / dua jari: geser
          </div>
        </div>
        <div className="control-panel">
          <Eyebrow>BUAT JADI PERSONAL</Eyebrow>
          <h1 className="editor-title">
            {puzzle ? "Huruf kecil, cerita besar." : "Fidget Clicker"}
          </h1>
          <p>
            {puzzle
              ? "Bayangkan nama atau pesan kecil dalam warna favoritmu."
              : "Pilih warna keycap."}
          </p>
          {puzzle && (
            <>
              <span className="field-label">
                Jumlah keycap <span>Maksimal 8</span>
              </span>
              <div className="key-count-control">
                <button
                  type="button"
                  aria-label="Kurangi keycap"
                  disabled={keyCount <= 1}
                  onClick={() => {
                    setKeyCount(keyCount - 1);
                    setWord(word.slice(0, keyCount - 1));
                  }}
                >
                  −
                </button>
                <output aria-live="polite">{keyCount} keycap</output>
                <button
                  type="button"
                  aria-label="Tambah keycap"
                  disabled={keyCount >= 8}
                  onClick={() => setKeyCount(keyCount + 1)}
                >
                  +
                </button>
              </div>
              <label className="field-label" htmlFor="letters">
                Huruf pilihanmu <span>{word.length}/8</span>
              </label>
              <input
                id="letters"
                className="text-input"
                value={word}
                maxLength={8}
                onChange={(e) => {
                  const value = e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 8);
                  setWord(value);
                  setKeyCount((count) => Math.max(count, value.length, 1));
                }}
              />
            </>
          )}
          <span className="field-label">
            Warna keycap <span>Preview seluruh keycap</span>
          </span>
          <div className="swatches">
            {palette.map(([value, label]) => (
              <button
                key={value}
                className={`swatch ${color === value ? "selected" : ""}`}
                style={{ background: value }}
                aria-label={label}
                aria-pressed={color === value}
                onClick={() => setColor(value)}
              />
            ))}
          </div>
          <button
            className="text-link palette-reset"
            onClick={() => setColor("")}
          >
            Pakai warna campuran
          </button>
          <div className="control-total">
            <span>Harga sementara</span>
            <strong>{rupiah(puzzle ? keyCount * 12000 : 35000)}</strong>
          </div>
          <small>
            Belum termasuk ongkir. Huruf, warna, dan model hanya untuk mencoba
            tampilan UI.
          </small>
          <button className="button" onClick={() => setMessage(true)}>
            Simpan desain <ArrowRight size={16} />
          </button>
          {message && (
            <p className="control-message" role="status">
              Penyimpanan belum tersedia pada preview ini. Kamu bisa menjelajahi
              contoh desain di dashboard.
            </p>
          )}
          <Link className="text-link palette-reset" href="/dashboard">
            Lihat dashboard contoh <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </>
  );
}
export function Dashboard() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("semua");
  const shown = designs.filter(
    (d) =>
      (tab === "semua" || d.status === "Draft") &&
      `${d.name} ${d.code}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <Eyebrow>RUANG KECIL KAMU</Eyebrow>
          <h1>Hai, teman Giftery!</h1>
          <p>Ide yang kamu simpan. Hadiah yang punya cerita.</p>
        </div>
        <Link href="/generator" className="button">
          Bikin desain baru <Plus size={17} />
        </Link>
      </div>
      <DemoNotice />
      <div className="dashboard-tabs">
        {[
          ["semua", "Semua desain"],
          ["draft", "Draft"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
        <Link href="/akun">
          Pengaturan akun <ArrowUpRight size={13} />
        </Link>
      </div>
      <div className="dashboard-tools">
        <h2>
          Desain tersimpan <span className="count-badge">{shown.length}</span>
        </h2>
        <label className="search-wrap">
          <Search size={15} />
          <input
            className="text-input search-input"
            aria-label="Cari desain"
            placeholder="Cari nama atau kode desain"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="design-grid">
        {shown.map((d) => (
          <article className="design-card" key={d.id}>
            <Link href={`/desain/${d.id}`}>
              <KeyArt word={d.word} variant={d.variant} />
            </Link>
            <div className="design-card-body">
              <span>{d.type.toUpperCase()}</span>
              <h3>{d.name}</h3>
              <p className="design-code">{d.code}</p>
              <p className="design-price">{rupiah(d.price)}</p>
              <div className="design-card-bottom">
                <span
                  className={`status ${d.status === "Draft" ? "draft" : ""}`}
                >
                  {d.status}
                </span>
                <Link
                  className="icon-button"
                  href={`/desain/${d.id}`}
                  aria-label={`Lihat ${d.name}`}
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </article>
        ))}
        {shown.length === 0 && (
          <div className="empty-state">
            Belum ada desain yang cocok. Coba kata lain atau lihat semua desain.
          </div>
        )}
      </div>
      <section className="orders-section">
        <div className="dashboard-tools">
          <h2>Riwayat pesanan</h2>
          <span className="subtle-note">2 pesanan contoh</span>
        </div>
        <div className="order-list">
          {[
            {
              d: designs[0],
              qty: 2,
              date: "8 September 2026",
              status: "Selesai",
            },
            {
              d: designs[2],
              qty: 1,
              date: "9 September 2026",
              status: "Diproses",
            },
          ].map(({ d, qty, date, status }, i) => (
            <Link className="order-row" key={d.id} href={`/desain/${d.id}`}>
              <div className="order-thumb">
                <Box size={25} />
              </div>
              <div className="order-info">
                <h3>{d.name}</h3>
                <p>
                  DEMO-00{i + 1} · Shopee · {date}
                </p>
                <p>
                  {qty} × {rupiah(d.price)} · {d.code}
                </p>
              </div>
              <div className="order-money">
                <strong>{rupiah(qty * d.price)}</strong>
                <span>Subtotal · belum ongkir</span>
              </div>
              <span className="status">{status}</span>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
export function LoginPreview() {
  const [message, setMessage] = useState("");
  return (
    <div className="auth-layout">
      <div className="auth-art">
        <Eyebrow>SELAMAT DATANG DI GIFTERYART</Eyebrow>
        <h2>
          Cerita kecilmu
          <br />
          dimulai di sini.
        </h2>
        <KeyArt word="YOU" variant="lavender" />
      </div>
      <div className="auth-form">
        <h1>Halo, kamu.</h1>
        <p>Satu langkah lebih dekat ke hadiah yang personal.</p>
        <button
          className="google-button"
          onClick={() =>
            setMessage(
              "Login Google akan tersedia saat akun dihubungkan. Untuk sekarang, jelajahi mode demo.",
            )
          }
        >
          <span className="google-g">G</span>Lanjutkan dengan Google
        </button>
        <div className="divider">atau pakai email</div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(
              "Ini preview formulir. Email tidak dikirim atau disimpan.",
            );
          }}
        >
          <label className="field-label" htmlFor="email">
            Email kamu
          </label>
          <input
            id="email"
            type="email"
            required
            className="text-input"
            placeholder="kamu@email.com"
          />
          <button className="button" type="submit">
            Lanjutkan dengan email <ArrowRight size={16} />
          </button>
        </form>
        {message && (
          <p role="status" className="control-message">
            {message}
          </p>
        )}
        <DemoNotice>Preview login · belum terhubung ke Clerk.</DemoNotice>
        <Link className="text-link auth-bottom" href="/generator">
          Jelajahi studio demo <ArrowUpRight size={14} />
        </Link>
      </div>
    </div>
  );
}
export function CopyCode({ code }: { code: string }) {
  const [status, setStatus] = useState("");
  return (
    <>
      <button
        className="button outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setStatus("Kode contoh disalin.");
          } catch {
            setStatus(`Salin manual: ${code}`);
          }
        }}
      >
        {status ? <Check size={16} /> : <Copy size={16} />}Salin kode
      </button>
      {status && (
        <p role="status" className="toast">
          {status}
        </p>
      )}
    </>
  );
}
