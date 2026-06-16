import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../utils/api";

const DoctorsList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Fungsi untuk membuat avatar default
  const getAvatarUrl = (name, bg = "0d9488") => {
    return `https://ui-avatars.com/api/?background=${bg}&color=fff&name=${encodeURIComponent(name || "D")}&length=1&bold=true&size=64`;
  };

  // Fungsi untuk mendapatkan URL foto yang benar
  const getPhotoUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith("http")) return photoPath;
    const baseUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
    return `${baseUrl}/storage/${photoPath}`;
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get("/doctors");
      console.log("Doctors data:", response.data);

      const doctorsList = response.data.data || [];

      const processedDoctors = doctorsList.map((doctor) => {
        let fotoUrl =
          doctor.foto_url || doctor.foto || doctor.photo_url || null;

        if (fotoUrl) {
          fotoUrl = getPhotoUrl(fotoUrl);
        }

        return {
          ...doctor,
          foto_url: fotoUrl,
        };
      });

      setDoctors(processedDoctors);
      console.log("Processed doctors with photos:", processedDoctors);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConsult = (doctorId) => {
    if (!user) {
      navigate("/login");
    } else {
      navigate("/consultation", { state: { doctorId } });
    }
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.nama_dokter?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.spesialis?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="text-gray-400 mt-3">Memuat daftar dokter...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                👨‍⚕️ Daftar Dokter
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Temukan dokter terbaik untuk konsultasi kesehatan Anda
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Cari dokter berdasarkan nama atau spesialis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white shadow-sm"
            />
          </div>
        </div>

        {doctors.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">👨‍⚕️</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada Dokter
            </h3>
            <p className="text-gray-400">Belum ada dokter yang terdaftar</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-gray-100"
                >
                  <div className="p-6">
                    <div className="flex items-center mb-4">
                      {/* Foto Profil Dokter */}
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                        {doctor.foto_url ? (
                          <img
                            src={doctor.foto_url}
                            alt={doctor.nama_dokter || "Dokter"}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getAvatarUrl(
                                doctor.nama_dokter || "D",
                              );
                            }}
                          />
                        ) : (
                          <img
                            src={getAvatarUrl(doctor.nama_dokter || "D")}
                            alt={doctor.nama_dokter || "Dokter"}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="ml-4 flex-1 min-w-0">
                        <h3 className="text-xl font-semibold text-gray-800 truncate">
                          {doctor.nama_dokter || "Dokter"}
                        </h3>
                        <p className="text-emerald-600 text-sm truncate font-medium">
                          {doctor.spesialis || "Spesialis"}
                        </p>
                        {doctor.foto_url && (
                          <p className="text-xs text-green-500 mt-0.5">
                            ✅ Foto dari tabel DOCTORS
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-gray-600 text-sm flex items-center gap-1">
                        <span className="font-semibold">💰 Biaya:</span>
                        <span className="text-green-600 font-medium">
                          Rp{" "}
                          {doctor.biaya_konsultasi?.toLocaleString("id-ID") ||
                            "0"}
                        </span>
                      </p>
                      <p className="text-gray-600 text-sm flex items-center gap-1">
                        <span className="font-semibold">📅 Jadwal:</span>
                        <span>{doctor.jadwal_praktik || "Belum diatur"}</span>
                      </p>
                      <p className="text-gray-600 text-sm flex items-center gap-1">
                        <span className="font-semibold">⭐ Rating:</span>
                        <span className="text-yellow-500">★★★★★</span>
                        <span className="text-gray-400">(4.9)</span>
                      </p>
                    </div>

                    <button
                      onClick={() => handleConsult(doctor.id)}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-medium py-2.5 px-4 rounded-xl transition duration-200 shadow-md hover:shadow-lg"
                    >
                      💬 Konsultasi Sekarang
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredDoctors.length === 0 && doctors.length > 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  Tidak ada dokter yang sesuai dengan pencarian "{searchTerm}"
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-400">
                Total {filteredDoctors.length} dokter tersedia
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorsList;
