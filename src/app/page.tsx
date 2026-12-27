import { Navbar } from "@/components/navbar";
import { QrStudio } from "@/components/qr-studio";

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#060807] overflow-hidden">
      {/* Top subtle ambient vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(116,232,164,0.08),transparent_50%)]"
      />

      <div className="relative z-10 flex flex-col flex-1">
        <Navbar />

        <main className="flex-1 flex flex-col items-center">
          {/* Hero */}
          <section className="text-center max-w-2xl mx-auto px-6 pt-6 pb-10 sm:pt-10 sm:pb-12">
            <h1 className="text-3xl sm:text-4xl md:text-[44px] font-medium tracking-tight leading-[1.16] text-white">
              <span className="text-[#74e8a4]">Instant QR Codes:</span> Convert
              <br />
              <span className="text-[#74e8a4]">Anything,</span> Anywhere.
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-white/65">
              Our user-friendly platform makes it easy to design and share your
              codes.
            </p>
          </section>

          {/* Main Interactive QR Generator Studio */}
          <QrStudio />
        </main>
      </div>
    </div>
  );
}
