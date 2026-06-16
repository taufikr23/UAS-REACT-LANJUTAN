import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../utils/api";
import ChatRoom from "../components/Chat/ChatRoom";

const ConsultationHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [unreadMap, setUnreadMap] = useState({});
  const [lastMessages, setLastMessages] = useState({});

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const getAvatarUrl = (name, bg = "10b981") => {
    return `https://ui-avatars.com/api/?background=${bg}&color=fff&name=${encodeURIComponent(name || "D")}&length=1&bold=true&size=40`;
  };

  const getPhotoUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith("http")) return photoPath;
    const baseUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
    return `${baseUrl}/storage/${photoPath}`;
  };

  const formatLastMessage = (message, isFromDoctor, doctorName) => {
    if (!message) return "Belum ada pesan";

    if (message.includes("DIAGNOSIS DOKTER")) {
      return (
        <>
          <span className="font-medium text-purple-600">
            {isFromDoctor ? `${doctorName}: ` : "Anda: "}
          </span>
          <span className="text-purple-500">🩺 Diagnosis dikirim</span>
        </>
      );
    }

    if (message.includes("RESEP DARI DOKTER")) {
      return (
        <>
          <span className="font-medium text-amber-600">
            {isFromDoctor ? `${doctorName}: ` : "Anda: "}
          </span>
          <span className="text-amber-500">📋 Resep obat dikirim</span>
        </>
      );
    }

    return (
      <>
        <span className="font-medium">
          {isFromDoctor ? `${doctorName}: ` : "Anda: "}
        </span>
        {message.length > 50 ? message.substring(0, 50) + "..." : message}
      </>
    );
  };

  const fetchConsultations = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      console.log("Fetching consultations for user:", user.id);
      const response = await api.get(`/consultations/user/${user.id}`);
      console.log("Full API Response:", response.data);

      const data = response.data.data || [];

      if (data.length > 0) {
        console.log("Sample consultation data:", data[0]);
      }

      const processedData = data.map((consultation) => ({
        ...consultation,
        doctor_id: consultation.doctor_id || consultation.doctors?.id,
        doctors: {
          ...consultation.doctors,
          foto_url: getPhotoUrl(
            consultation.doctors?.foto || consultation.doctors?.foto_url,
          ),
        },
      }));

      setConsultations(processedData);
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchUnreadCounts = useCallback(async () => {
    try {
      const res = await api.get("/chat/unread/by-consultation");
      setUnreadMap(res.data.data || {});
    } catch (err) {
      console.error("Error fetching unread counts:", err);
    }
  }, []);

  const fetchLastMessage = useCallback(async (consultationId) => {
    try {
      const res = await api.get(`/chat/${consultationId}`);
      const messages = res.data.data || [];
      if (messages.length > 0) {
        setLastMessages((prev) => ({
          ...prev,
          [consultationId]: messages[messages.length - 1],
        }));
      }
    } catch (err) {
      console.error(`Error fetching last message:`, err);
    }
  }, []);

  useEffect(() => {
    fetchConsultations();
    fetchUnreadCounts();

    const interval = setInterval(() => {
      fetchUnreadCounts();
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchConsultations, fetchUnreadCounts]);

  useEffect(() => {
    if (consultations.length > 0) {
      consultations.forEach((consultation) => {
        fetchLastMessage(consultation.id);
      });
    }
  }, [consultations, fetchLastMessage]);

  // Reset ke halaman 1 ketika data berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [consultations.length]);

  const handleOpenChat = async (consultation) => {
    if (!consultation.doctor_id && !consultation.doctors?.id) {
      console.error("ERROR: No doctor_id found in consultation:", consultation);
      alert("Data dokter tidak lengkap. Silahkan refresh halaman.");
      return;
    }

    try {
      await api.put(`/chat/read/${consultation.id}`);
      setUnreadMap((prev) => ({ ...prev, [consultation.id]: 0 }));
    } catch (err) {
      console.error("Error marking as read:", err);
    }

    setSelectedConsultation(consultation);
    setShowChat(true);
  };

  const handleCloseChat = () => {
    setShowChat(false);
    setSelectedConsultation(null);
    fetchUnreadCounts();
    if (selectedConsultation) {
      fetchLastMessage(selectedConsultation.id);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays === 1) return "Kemarin";
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  const totalUnread = Object.values(unreadMap).reduce((a, b) => a + b, 0);

  const getStatusBadge = (status) => {
    if (status === "completed") {
      return {
        bg: "bg-green-100",
        text: "text-green-700",
        icon: "✅",
        label: "Selesai",
      };
    }
    return {
      bg: "bg-yellow-100",
      text: "text-yellow-700",
      icon: "⏳",
      label: "Aktif",
    };
  };

  // Pagination calculations
  const totalPages = Math.ceil(consultations.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentConsultations = consultations.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate page numbers
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        end = 4;
      }
      if (currentPage >= totalPages - 2) {
        start = totalPages - 3;
      }

      if (start > 2) {
        pages.push("...");
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages - 1) {
        pages.push("...");
      }

      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="text-gray-400 mt-3">Memuat riwayat konsultasi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-2 rounded-xl text-2xl">
                💬
              </span>
              Riwayat Konsultasi
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {consultations.length} konsultasi • {totalUnread} pesan baru
            </p>
          </div>
          {totalUnread > 0 && (
            <div className="bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2 animate-pulse shadow-lg">
              <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
              <span className="font-semibold">{totalUnread}</span>
              <span className="text-sm">pesan baru</span>
            </div>
          )}
        </div>

        {consultations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-12 text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada Konsultasi
            </h3>
            <p className="text-gray-400 mb-6">
              Mulai konsultasi dengan dokter sekarang juga
            </p>
            <button
              onClick={() => navigate("/consultation")}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-semibold transition shadow-lg hover:shadow-xl"
            >
              🚀 Mulai Konsultasi
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {currentConsultations.map((consultation) => {
                const unreadCount = unreadMap[consultation.id] || 0;
                const lastMessage = lastMessages[consultation.id];
                const isLastMessageFromDoctor =
                  lastMessage?.sender_id !== user?.id;
                const doctorName =
                  consultation.doctors?.nama_dokter || "Dokter";
                const doctorPhoto = consultation.doctors?.foto_url;
                const statusBadge = getStatusBadge(
                  consultation.status_konsultasi,
                );

                return (
                  <div
                    key={consultation.id}
                    className={`group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border-2 ${
                      unreadCount > 0
                        ? "border-emerald-400 bg-emerald-50/50 hover:border-emerald-500"
                        : "border-transparent hover:border-gray-200"
                    }`}
                    onClick={() => handleOpenChat(consultation)}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          <div
                            className={`w-14 h-14 rounded-full overflow-hidden border-2 ${
                              unreadCount > 0
                                ? "border-emerald-500"
                                : "border-gray-200"
                            }`}
                          >
                            <img
                              src={doctorPhoto || getAvatarUrl(doctorName)}
                              alt={doctorName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = getAvatarUrl(doctorName);
                              }}
                            />
                          </div>
                          {unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg ring-2 ring-white">
                              {unreadCount}
                            </div>
                          )}
                          <div
                            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                              consultation.status_konsultasi === "completed"
                                ? "bg-gray-400"
                                : "bg-green-400 animate-pulse"
                            }`}
                          ></div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-800 text-lg group-hover:text-emerald-600 transition">
                              {doctorName}
                            </h3>
                            <span className="text-xs text-gray-400">
                              • {formatDate(lastMessage?.created_at)}
                            </span>
                            {unreadCount > 0 && (
                              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                                {unreadCount} baru
                              </span>
                            )}
                          </div>

                          <div className="text-sm text-gray-500 truncate">
                            {lastMessage ? (
                              formatLastMessage(
                                lastMessage.message,
                                isLastMessageFromDoctor,
                                doctorName,
                              )
                            ) : (
                              <span className="text-gray-400">
                                Belum ada pesan
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 mt-3 pt-2 border-t border-gray-100">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <span className="text-green-500">🩺</span>
                              {consultation.doctors?.spesialis || "Dokter"}
                            </span>
                            <span
                              className={`text-xs px-3 py-1 rounded-full font-medium ${statusBadge.bg} ${statusBadge.text}`}
                            >
                              {statusBadge.icon} {statusBadge.label}
                            </span>
                            {consultation.hasil_diagnosa && (
                              <span className="text-xs text-purple-500 flex items-center gap-1">
                                <span>📋</span> Sudah didiagnosis
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenChat(consultation);
                          }}
                          className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                            unreadCount > 0
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg transform hover:scale-105"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          <span>💬</span>
                          Chat
                          {unreadCount > 0 && (
                            <span className="bg-white text-emerald-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                              {unreadCount}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  Menampilkan {indexOfFirstItem + 1} -{" "}
                  {Math.min(indexOfLastItem, consultations.length)} dari{" "}
                  {consultations.length} konsultasi
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 hover:bg-gray-100 hover:text-emerald-600 shadow-sm"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>

                  {getPageNumbers().map((page, index) => (
                    <React.Fragment key={index}>
                      {page === "..." ? (
                        <span className="px-2 text-gray-400">...</span>
                      ) : (
                        <button
                          onClick={() => goToPage(page)}
                          className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                            currentPage === page
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                              : "bg-white text-gray-700 hover:bg-gray-100 hover:text-emerald-600 shadow-sm"
                          }`}
                        >
                          {page}
                        </button>
                      )}
                    </React.Fragment>
                  ))}

                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === totalPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 hover:bg-gray-100 hover:text-emerald-600 shadow-sm"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showChat && selectedConsultation && (
        <ChatRoom
          consultationId={selectedConsultation.id}
          doctorId={
            selectedConsultation.doctor_id || selectedConsultation.doctors?.id
          }
          doctorName={selectedConsultation.doctors?.nama_dokter}
          patientName={user?.nama}
          doctorPhoto={selectedConsultation.doctors?.foto_url}
          patientPhoto={user?.foto_url}
          onClose={handleCloseChat}
        />
      )}
    </div>
  );
};

export default ConsultationHistory;
