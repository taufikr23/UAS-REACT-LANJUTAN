import React, { useState, useEffect } from "react";
import api from "../utils/api";

// Toast Notification Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor =
    type === "success"
      ? "bg-green-500"
      : type === "error"
        ? "bg-red-500"
        : "bg-blue-500";
  const icon = type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️";

  return (
    <div className="fixed top-20 right-4 z-50 animate-slide-in">
      <div
        className={`${bgColor} text-white px-6 py-4 rounded-2xl shadow-2xl max-w-md flex items-start gap-3`}
      >
        <span className="text-xl">{icon}</span>
        <div className="flex-1">
          <p className="text-sm font-medium">{message}</p>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white">
          ✕
        </button>
      </div>
    </div>
  );
};

// Modal Konfirmasi
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  type = "primary",
}) => {
  if (!isOpen) return null;

  const getButtonColor = () => {
    if (type === "danger") return "bg-red-500 hover:bg-red-600";
    if (type === "success") return "bg-green-500 hover:bg-green-600";
    return "bg-emerald-500 hover:bg-emerald-600";
  };

  const getIcon = () => {
    if (type === "danger") return "⚠️";
    if (type === "success") return "✅";
    return "ℹ️";
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 animate-scale-up">
        <div className="text-center mb-4">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
              type === "danger"
                ? "bg-red-100"
                : type === "success"
                  ? "bg-green-100"
                  : "bg-emerald-100"
            }`}
          >
            <span className="text-3xl">{getIcon()}</span>
          </div>
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <p className="text-gray-500 text-sm mt-1">{message}</p>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
          >
            {cancelText || "Batal"}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-4 py-2.5 text-white font-medium rounded-xl transition shadow-md hover:shadow-lg ${getButtonColor()}`}
          >
            {confirmText || "Konfirmasi"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminPayments = () => {
  const [activeTab, setActiveTab] = useState("product");
  const [productPayments, setProductPayments] = useState([]);
  const [consultationPayments, setConsultationPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({
    isOpen: false,
    paymentId: null,
    action: null,
    type: null,
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (activeTab === "product") {
      fetchProductPayments();
    } else {
      fetchConsultationPayments();
    }
  }, [activeTab]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const hideToast = () => {
    setToast(null);
  };

  const fetchProductPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get("/payments");
      setProductPayments(res.data.data || []);
    } catch (err) {
      console.error("Error fetching product payments:", err);
      showToast("Gagal memuat data pembayaran produk", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchConsultationPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get("/consultation-payments/admin/all");
      setConsultationPayments(res.data.data || []);
    } catch (err) {
      console.error("Error fetching consultation payments:", err);
      showToast("Gagal memuat data pembayaran konsultasi", "error");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (paymentId, action, type) => {
    setModal({
      isOpen: true,
      paymentId,
      action,
      type,
    });
  };

  const closeModal = () => {
    setModal({ isOpen: false, paymentId: null, action: null, type: null });
  };

  const confirmAction = async () => {
    const { paymentId, action, type } = modal;
    setProcessing(paymentId);

    try {
      if (type === "product") {
        const status = action === "verify" ? "verified" : "rejected";
        await api.put(`/payments/${paymentId}/verify`, {
          payment_status: status,
        });
        showToast(
          `✅ Pembayaran produk ${status === "verified" ? "diverifikasi" : "ditolak"}`,
          status === "verified" ? "success" : "error",
        );
        fetchProductPayments();
      } else {
        const status = action === "verify" ? "paid" : "failed";
        await api.put(`/consultation-payments/${paymentId}/verify`, {
          payment_status: status,
        });
        showToast(
          `✅ Pembayaran konsultasi ${status === "paid" ? "diverifikasi" : "ditolak"}`,
          status === "paid" ? "success" : "error",
        );
        fetchConsultationPayments();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal memverifikasi", "error");
    } finally {
      setProcessing(null);
      closeModal();
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-700",
      verified: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      completed: "bg-blue-100 text-blue-700",
      paid: "bg-green-100 text-green-700",
      failed: "bg-red-100 text-red-700",
    };
    return badges[status] || "bg-gray-100";
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "⏳ Menunggu Verifikasi",
      verified: "✅ Diverifikasi",
      rejected: "❌ Ditolak",
      completed: "✅ Selesai",
      paid: "✅ Diverifikasi",
      failed: "❌ Ditolak",
    };
    return texts[status] || status;
  };

  const formatRupiah = (value) => {
    return new Intl.NumberFormat("id-ID").format(value || 0);
  };

  // Pagination logic
  const currentPayments =
    activeTab === "product" ? productPayments : consultationPayments;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedPayments = currentPayments.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(currentPayments.length / itemsPerPage);
  const totalItems = currentPayments.length;
  const startItem = indexOfFirstItem + 1;
  const endItem = Math.min(indexOfLastItem, totalItems);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  // Get pending count
  const pendingCount = currentPayments.filter(
    (p) =>
      p.payment_status === "pending" || p.payment_status === "waiting_payment",
  ).length;

  // Get stats
  const stats = {
    total: currentPayments.length,
    pending: pendingCount,
    verified: currentPayments.filter(
      (p) =>
        p.payment_status === "verified" ||
        p.payment_status === "paid" ||
        p.payment_status === "completed",
    ).length,
    rejected: currentPayments.filter(
      (p) => p.payment_status === "rejected" || p.payment_status === "failed",
    ).length,
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
      {/* Toast */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={hideToast} />
      )}

      {/* Modal Konfirmasi */}
      <ConfirmModal
        isOpen={modal.isOpen}
        onClose={closeModal}
        onConfirm={confirmAction}
        title={
          modal.action === "verify"
            ? "Verifikasi Pembayaran"
            : "Tolak Pembayaran"
        }
        message={
          modal.action === "verify"
            ? "Apakah Anda yakin ingin memverifikasi pembayaran ini?"
            : "Apakah Anda yakin ingin menolak pembayaran ini?"
        }
        confirmText={modal.action === "verify" ? "✅ Verifikasi" : "❌ Tolak"}
        cancelText="Batal"
        type={modal.action === "verify" ? "success" : "danger"}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6 pb-2">
        <button
          onClick={() => setActiveTab("product")}
          className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
            activeTab === "product"
              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
              : "text-gray-500 hover:text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          💊 Pembayaran Produk
          {productPayments.filter((p) => p.payment_status === "pending")
            .length > 0 && (
            <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full">
              {
                productPayments.filter((p) => p.payment_status === "pending")
                  .length
              }
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("consultation")}
          className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
            activeTab === "consultation"
              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
              : "text-gray-500 hover:text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          💬 Pembayaran Konsultasi
          {consultationPayments.filter((p) => p.payment_status === "pending")
            .length > 0 && (
            <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full">
              {
                consultationPayments.filter(
                  (p) => p.payment_status === "pending",
                ).length
              }
            </span>
          )}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          <p className="text-xs text-yellow-500">Menunggu</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.verified}</p>
          <p className="text-xs text-green-500">Diverifikasi</p>
        </div>
        <div className="bg-red-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          <p className="text-xs text-red-500">Ditolak</p>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto"></div>
            <p className="text-gray-400 text-sm mt-3">Memuat data...</p>
          </div>
        ) : currentPayments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">💰</div>
            <p className="text-gray-400">Belum ada pembayaran</p>
          </div>
        ) : (
          <>
            {/* Info pagination */}
            <div className="flex justify-between items-center mb-3 text-sm text-gray-500">
              <span>
                Menampilkan {startItem} - {endItem} dari {totalItems} data
              </span>
              <span>Total: {totalItems} pembayaran</span>
            </div>

            <table className="min-w-full">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Tanggal
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    User / Pasien
                  </th>
                  {activeTab === "product" && (
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                      Order ID
                    </th>
                  )}
                  {activeTab === "consultation" && (
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                      Dokter
                    </th>
                  )}
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Jumlah
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Metode
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Bukti
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {paginatedPayments.map((payment) => {
                  const isPending =
                    payment.payment_status === "pending" ||
                    payment.payment_status === "waiting_payment";
                  const isVerified =
                    payment.payment_status === "verified" ||
                    payment.payment_status === "paid" ||
                    payment.payment_status === "completed";
                  const isRejected =
                    payment.payment_status === "rejected" ||
                    payment.payment_status === "failed";

                  return (
                    <tr
                      key={payment.id}
                      className="hover:bg-emerald-50/30 transition"
                    >
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(payment.created_at).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800 text-sm">
                          {activeTab === "product"
                            ? payment.profiles?.nama
                            : payment.profiles?.nama}
                        </p>
                        <p className="text-xs text-gray-400">
                          {payment.profiles?.email || "-"}
                        </p>
                      </td>
                      {activeTab === "product" && (
                        <td className="px-4 py-3 text-sm font-mono text-gray-500">
                          {payment.order_id?.slice(0, 8)}...
                        </td>
                      )}
                      {activeTab === "consultation" && (
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {payment.doctors?.nama_dokter || "-"}
                        </td>
                      )}
                      <td className="px-4 py-3 font-bold text-emerald-600 text-sm">
                        Rp {formatRupiah(payment.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {payment.payment_method === "bank_transfer"
                          ? "🏦 Transfer Bank"
                          : payment.payment_method === "qris"
                            ? "📱 QRIS"
                            : payment.payment_method === "virtual_account"
                              ? "🏧 VA"
                              : payment.payment_method}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(payment.payment_status)} flex items-center gap-1 w-fit`}
                        >
                          {getStatusText(payment.payment_status)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {payment.payment_proof ? (
                          <a
                            href={payment.payment_proof}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                          >
                            📎 Lihat
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isPending && (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                openModal(payment.id, "verify", activeTab)
                              }
                              disabled={processing === payment.id}
                              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50 shadow-sm"
                            >
                              {processing === payment.id
                                ? "..."
                                : "✅ Verifikasi"}
                            </button>
                            <button
                              onClick={() =>
                                openModal(payment.id, "reject", activeTab)
                              }
                              disabled={processing === payment.id}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50"
                            >
                              {processing === payment.id ? "..." : "❌ Tolak"}
                            </button>
                          </div>
                        )}
                        {isVerified && (
                          <span className="text-green-600 text-sm font-medium">
                            ✔️ Selesai
                          </span>
                        )}
                        {isRejected && (
                          <span className="text-red-600 text-sm font-medium">
                            ✖️ Ditolak
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 py-4 mt-4 border-t border-gray-100">
                <button
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    currentPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-sm"
                  }`}
                >
                  ← Sebelumnya
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                          currentPage === pageNum
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-emerald-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <>
                      <span className="w-8 h-8 flex items-center justify-center text-gray-400">
                        ...
                      </span>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                          currentPage === totalPages
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-emerald-100"
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>
                <span className="text-sm text-gray-500">
                  Halaman {currentPage} dari {totalPages}
                </span>
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    currentPage === totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-sm"
                  }`}
                >
                  Selanjutnya →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes scaleUp {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slideIn 0.3s ease-out;
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scale-up {
          animation: scaleUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AdminPayments;
