import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "dokter") {
        navigate("/doctor/dashboard");
      } else {
        navigate("/patient/dashboard");
      }
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [user, navigate]);

  const features = [
    {
      icon: "💬",
      title: "Konsultasi Dokter Online",
      description:
        "Chat langsung dengan dokter profesional kapan saja dan di mana saja",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: "💊",
      title: "Beli Obat Mudah",
      description:
        "Dapatkan obat sesuai resep dengan harga terjangkau dan pengiriman cepat",
      color: "from-emerald-500 to-teal-500",
    },
    {
      icon: "📋",
      title: "Riwayat Kesehatan",
      description:
        "Simpan dan lacak riwayat konsultasi serta pembelian obat Anda",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: "👨‍⚕️",
      title: "Dokter Terpercaya",
      description:
        "Dokter berpengalaman dan tersertifikasi siap membantu kesehatan Anda",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-emerald-50/30 to-teal-50/30">
      {/* Navbar Landing */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
              T-Medic
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-6 py-2.5 text-gray-600 hover:text-emerald-600 font-semibold transition-all duration-300 hover:scale-105"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-7 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-200 hover:shadow-xl hover:scale-105"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center relative overflow-hidden pt-20">
        {/* Background Decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-0 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-teal-300/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-emerald-100/10 to-teal-100/10 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-emerald-100/80 backdrop-blur-sm text-emerald-700 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                Solusi Kesehatan Modern
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-800 leading-tight">
                Kesehatan Anda,{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
                  Prioritas Kami
                </span>
              </h1>

              <p className="text-xl text-gray-500 leading-relaxed max-w-lg">
                Konsultasi online dengan dokter profesional dan beli obat tanpa
                ribet. Dapatkan layanan kesehatan terbaik hanya di T-Medic.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-2xl transition-all duration-300 shadow-xl shadow-emerald-200 hover:shadow-2xl hover:scale-105 flex items-center gap-2"
                >
                  Mulai Sekarang
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-2xl transition-all duration-300 shadow-md hover:shadow-xl border-2 border-gray-200 hover:border-emerald-300 hover:scale-105"
                >
                  Sudah Punya Akun?
                </Link>
              </div>
            </div>

            {/* Right Content - Illustration */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md">
                {/* Decorative circles */}
                <div className="absolute -top-8 -left-8 w-32 h-32 bg-emerald-200/50 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-teal-200/50 rounded-full blur-2xl animate-pulse"></div>

                {/* Main Card */}
                <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50">
                  {/* Header Card */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                      <svg
                        className="w-7 h-7 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-lg">
                        Konsultasi Aktif
                      </p>
                      <p className="text-sm text-gray-500">
                        Dr. Ali Sahrojii • Spesialis Saraf
                      </p>
                    </div>
                    <span className="ml-auto flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
                      <span className="text-xs text-green-600 font-medium">
                        Online
                      </span>
                    </span>
                  </div>

                  {/* Chat Bubble */}
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 mb-4 border border-emerald-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      🩺 "Gejala yang Anda alami kemungkinan adalah alergi
                      musiman. Saya akan meresepkan antihistamin untuk
                      mengurangi keluhan."
                    </p>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-emerald-100">
                      <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        D
                      </div>
                      <p className="text-xs text-gray-400">
                        Dokter membalas • 2 menit lalu
                      </p>
                    </div>
                  </div>

                  {/* Input Chat */}
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Tanyakan keluhan Anda..."
                      className="flex-1 px-5 py-3 bg-gray-50/80 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm placeholder:text-gray-400"
                      disabled
                    />
                    <button className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl transition-all duration-300 shadow-lg shadow-emerald-200 hover:shadow-xl flex items-center gap-2">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                      Kirim
                    </button>
                  </div>

                  {/* Badge */}
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg shadow-emerald-200">
                    ✨ 24/7
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-white/60 backdrop-blur-sm">
        <div className="container mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-emerald-600 font-semibold text-sm tracking-wider uppercase">
              Layanan Kami
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mt-3 mb-4">
              Layanan Unggulan{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
                T-Medic
              </span>
            </h2>
            <p className="text-gray-500 text-lg">
              Kami menyediakan berbagai layanan kesehatan untuk memudahkan Anda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100/50 hover:border-emerald-200"
              >
                <div
                  className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-3xl mb-5 shadow-lg group-hover:scale-110 transition-all duration-300 group-hover:rotate-3`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-emerald-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
                <div className="mt-4 w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full group-hover:w-24 transition-all duration-500"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="relative bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 rounded-3xl p-16 text-center text-white shadow-2xl overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <svg
                className="absolute -top-20 -left-20 w-64 h-64 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="12" />
              </svg>
              <svg
                className="absolute -bottom-20 -right-20 w-64 h-64 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="12" />
              </svg>
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-5 py-2 rounded-full text-sm font-semibold mb-6">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                Bergabung Sekarang
              </div>

              <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
                Siap Menjaga Kesehatan Anda?
              </h2>
              <p className="text-emerald-100 text-lg mb-10 max-w-2xl mx-auto">
                Bergabunglah dan rasakan kemudahan layanan kesehatan modern dari
                T-Medic
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="px-10 py-4 bg-white text-emerald-600 font-bold rounded-2xl transition-all duration-300 hover:bg-emerald-50 shadow-xl hover:shadow-2xl hover:scale-105 flex items-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                    />
                  </svg>
                  Daftar Gratis
                </Link>
                <Link
                  to="/login"
                  className="px-10 py-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-semibold rounded-2xl transition-all duration-300 border-2 border-white/30 hover:border-white/50 hover:scale-105"
                >
                  Login
                </Link>
              </div>

              <div className="flex justify-center items-center gap-8 mt-10 pt-8 border-t border-white/20">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-emerald-200"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span className="text-sm text-emerald-100">100% Aman</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-emerald-200"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-emerald-100">Terpercaya</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-emerald-200"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-emerald-100">24/7 Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <span className="text-2xl font-extrabold text-white">
                  T-Medic
                </span>
              </div>
              <p className="text-gray-400 text-sm max-w-md leading-relaxed">
                Solusi kesehatan modern untuk Anda. Konsultasi online dengan
                dokter profesional dan beli obat tanpa ribet.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4">Menu</h4>
              <div className="flex flex-col gap-2 text-sm text-gray-400">
                <Link to="/" className="hover:text-emerald-400 transition">
                  Beranda
                </Link>
                <Link to="/login" className="hover:text-emerald-400 transition">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hover:text-emerald-400 transition"
                >
                  Daftar
                </Link>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4">Kontak</h4>
              <div className="flex flex-col gap-2 text-sm text-gray-400">
                <p>📧 info@t-medic.com</p>
                <p>📞 +62 812 3456 7890</p>
                <p>📍 Jakarta, Indonesia</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © 2024 T-Medic. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-gray-500">
              <Link to="/" className="hover:text-emerald-400 transition">
                Privacy Policy
              </Link>
              <Link to="/" className="hover:text-emerald-400 transition">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
