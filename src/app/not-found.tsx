import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
      <div className="text-center">
        <p className="text-6xl mb-4">📓</p>
        <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm mb-6" style={{ color: "var(--muted-foreground)" }}>
          Halaman yang kamu cari tidak ada.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          Kembali ke Jurnal
        </Link>
      </div>
    </div>
  );
}
