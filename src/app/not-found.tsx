import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="text-center">
        <p className="text-6xl mb-4">📓</p>
        <h1 className="text-2xl font-bold tracking-tight mb-2 text-foreground">
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm mb-6 text-muted-foreground">
          Halaman yang kamu cari tidak ada.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Kembali ke Jurnal
        </Link>
      </div>
    </div>
  );
}
