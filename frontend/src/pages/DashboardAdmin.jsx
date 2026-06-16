import React, { useState, useEffect } from "react";
import api from "../utils/api";
import AdminPayments from "./AdminPayments";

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

// Modal Edit Stok
const EditStockModal = ({ isOpen, onClose, medicine, onSave }) => {
  const [stock, setStock] = useState(medicine?.stok || 0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (medicine) {
      setStock(medicine.stok || 0);
    }
  }, [medicine]);

  if (!isOpen || !medicine) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (stock < 0) {
      alert("Stok tidak boleh negatif");
      return;
    }
    setLoading(true);
    try {
      await onSave(medicine.id, stock);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 animate-scale-up">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">✏️ Edit Stok Obat</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Nama Obat
            </label>
            <p className="text-gray-600 text-sm bg-gray-50 p-2 rounded-lg">
              {medicine.nama_obat}
            </p>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Stok Saat Ini
            </label>
            <p className="text-gray-600 text-sm bg-gray-50 p-2 rounded-lg">
              {medicine.stok} unit
            </p>
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">
              Stok Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value) || 0)}
              className="w-full border-2 border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              min="0"
              required
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "💾 Simpan Stok"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DashboardAdmin = () => {
  const [activeTab, setActiveTab] = useState("doctors");
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(null);
  const [toast, setToast] = useState(null);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const [medicineForm, setMedicineForm] = useState({
    nama_obat: "",
    kategori: "",
    harga: "",
    stok: "",
    deskripsi: "",
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const hideToast = () => {
    setToast(null);
  };

  useEffect(() => {
    if (activeTab === "doctors") {
      fetchDoctors();
      fetchUsers();
    }
    if (activeTab === "medicines") fetchMedicines();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "applications") {
      fetchApplications();
      setCurrentPage(1);
    }
  }, [activeTab]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentApplications = applications.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(applications.length / itemsPerPage);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get("/doctors");
      setDoctors(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const res = await api.get("/medicines");
      setMedicines(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/profiles");
      setUsers(res.data.data);
    } catch (err) {
      console.error("Gagal ambil data user:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await api.get("/doctor-applications");
      setApplications(res.data.data);
    } catch (err) {
      console.error("Gagal ambil pengajuan:", err);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    if (!window.confirm(`Ubah role user ini menjadi ${newRole}?`)) return;

    try {
      const userToUpdate = users.find((u) => u.id === userId);
      await api.put(`/profiles/${userId}/role`, { role: newRole });

      if (newRole === "dokter") {
        const { data: existingDoctors } = await api.get("/doctors");
        const alreadyDoctor = existingDoctors.data.some(
          (d) => d.user_id === userId,
        );

        if (!alreadyDoctor) {
          await api.post("/doctors", {
            user_id: userId,
            nama_dokter: userToUpdate?.nama || "Dokter Baru",
            spesialis: "Dokter Umum",
            biaya_konsultasi: 50000,
            jadwal_praktik: "Senin - Jumat, 09:00 - 17:00",
            foto: "",
          });
        }
      }

      if (newRole !== "dokter") {
        const { data: doctors } = await api.get("/doctors");
        const doctorToDelete = doctors.data.find((d) => d.user_id === userId);
        if (doctorToDelete) {
          await api.delete(`/doctors/${doctorToDelete.id}`);
        }
      }

      showToast(`✅ Role berhasil diubah menjadi ${newRole}`, "success");
      fetchUsers();
      fetchDoctors();
    } catch (err) {
      showToast(
        err.response?.data?.message || "❌ Gagal mengubah role",
        "error",
      );
    }
  };

  const deleteDoctor = async (id) => {
    if (
      !confirm(
        "Yakin hapus dokter ini? User akan otomatis berubah menjadi pasien.",
      )
    )
      return;

    try {
      const doctorToDelete = doctors.find((d) => d.id === id);
      if (doctorToDelete && doctorToDelete.user_id) {
        await api.put(`/profiles/${doctorToDelete.user_id}/role`, {
          role: "pasien",
        });
      }
      await api.delete(`/doctors/${id}`);
      showToast(
        "✅ Dokter dihapus dan role user diubah menjadi pasien",
        "success",
      );
      fetchDoctors();
      fetchUsers();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menghapus dokter",
        "error",
      );
    }
  };

  const deleteMedicine = async (id) => {
    if (!confirm("Yakin hapus obat ini?")) return;
    try {
      await api.delete(`/medicines/${id}`);
      showToast("✅ Obat berhasil dihapus", "success");
      fetchMedicines();
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menghapus obat", "error");
    }
  };

  const handleMedicineChange = (e) => {
    setMedicineForm({ ...medicineForm, [e.target.name]: e.target.value });
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/medicines", {
        ...medicineForm,
        harga: parseFloat(medicineForm.harga),
        stok: parseInt(medicineForm.stok),
      });
      showToast("✅ Obat berhasil ditambahkan", "success");
      setMedicineForm({
        nama_obat: "",
        kategori: "",
        harga: "",
        stok: "",
        deskripsi: "",
      });
      fetchMedicines();
    } catch (err) {
      showToast(
        err.response?.data?.message || "❌ Gagal menambahkan obat",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // 🔴 FITUR BARU: Edit Stok Obat
  const handleEditStock = (medicine) => {
    setEditingMedicine(medicine);
    setShowEditModal(true);
  };

  const handleSaveStock = async (medicineId, newStock) => {
    try {
      await api.put(`/medicines/${medicineId}`, { stok: newStock });
      showToast(`✅ Stok berhasil diupdate menjadi ${newStock}`, "success");
      setShowEditModal(false);
      setEditingMedicine(null);
      fetchMedicines();
    } catch (err) {
      showToast(err.response?.data?.message || "❌ Gagal update stok", "error");
    }
  };

  const handleApprove = async (id) => {
    if (!confirm("Setujui pengajuan ini? User akan menjadi dokter.")) return;
    setProcessing(id);
    try {
      const response = await api.put(`/doctor-applications/${id}/approve`);
      showToast(
        "✅ Pengajuan disetujui! User sekarang menjadi dokter.",
        "success",
      );
      fetchApplications();
      fetchDoctors();
      fetchUsers();

      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (response.data?.user_id === currentUser.id) {
        showToast(
          "Role Anda telah berubah menjadi DOKTER. Silakan login kembali.",
          "success",
        );
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menyetujui", "error");
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id) => {
    const pesan = prompt("Masukkan alasan penolakan:");
    if (pesan === null) return;
    setProcessing(id);
    try {
      await api.put(`/doctor-applications/${id}/reject`, {
        pesan_penolakan: pesan,
      });
      showToast("❌ Pengajuan ditolak.", "error");
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menolak", "error");
    } finally {
      setProcessing(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100";
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "⏳ Menunggu",
      approved: "✅ Disetujui",
      rejected: "❌ Ditolak",
    };
    return texts[status] || status;
  };

  const formatRupiah = (value) => {
    if (!value && value !== 0) return "0";
    return new Intl.NumberFormat("id-ID").format(value);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-emerald-50/30 to-teal-50/30 py-8">
      {/* Toast */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={hideToast} />
      )}

      {/* Modal Edit Stok */}
      <EditStockModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingMedicine(null);
        }}
        medicine={editingMedicine}
        onSave={handleSaveStock}
      />

      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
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
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Admin Dashboard
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Kelola data dokter, obat, user, dan pengajuan
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6 pb-2">
          {[
            { id: "doctors", label: "📋 Daftar Dokter" },
            { id: "medicines", label: "💊 Kelola Obat" },
            { id: "users", label: "👥 Kelola User" },
            { id: "applications", label: "📝 Pengajuan Dokter" },
            { id: "payments", label: "💰 Pembayaran" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-200"
                  : "text-gray-500 hover:text-emerald-600 hover:bg-emerald-50"
              }`}
            >
              {tab.label}
              {tab.id === "applications" &&
                applications.filter((a) => a.status === "pending").length >
                  0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {applications.filter((a) => a.status === "pending").length}
                  </span>
                )}
            </button>
          ))}
        </div>

        {/* TABEL DOKTER */}
        {activeTab === "doctors" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-emerald-600">👨‍⚕️</span> Daftar Dokter
            </h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto"></div>
                <p className="text-gray-400 mt-2">Memuat data...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Nama
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Spesialis
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Biaya
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Jadwal
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-6 text-gray-400"
                        >
                          Belum ada dokter terdaftar
                        </td>
                      </tr>
                    ) : (
                      doctors.map((doctor) => (
                        <tr
                          key={doctor.id}
                          className="border-b hover:bg-emerald-50 transition"
                        >
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {doctor.nama_dokter}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {doctor.spesialis}
                          </td>
                          <td className="px-4 py-3 text-emerald-600 font-medium">
                            Rp {formatRupiah(doctor.biaya_konsultasi)}
                          </td>
                          <td className="px-4 py-3 text-gray-600 text-sm">
                            {doctor.jadwal_praktik}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => deleteDoctor(doctor.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* KELOLA OBAT */}
        {activeTab === "medicines" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-emerald-600">💊</span> Tambah Obat Baru
            </h3>
            <form
              onSubmit={handleAddMedicine}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
            >
              <input
                name="nama_obat"
                placeholder="Nama Obat"
                value={medicineForm.nama_obat}
                onChange={handleMedicineChange}
                className="border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
              <select
                name="kategori"
                value={medicineForm.kategori}
                onChange={handleMedicineChange}
                className="border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                <option value="">-- Pilih Kategori --</option>
                <option value="Analgesik">💊 Analgesik</option>
                <option value="Antipiretik">🌡️ Antipiretik</option>
                <option value="Antibiotik">🦠 Antibiotik</option>
                <option value="Antihistamin">🤧 Antihistamin</option>
                <option value="Antimabuk">🚗 Antimabuk</option>
                <option value="Antasida">🍽️ Antasida</option>
                <option value="Antibatik">😷 Antibatik</option>
                <option value="Antiflu">🤒 Antiflu</option>
                <option value="Antidepresan">😔 Antidepresan</option>
                <option value="Antijamur">🍄 Antijamur</option>
                <option value="Antivirus">🦠 Antivirus</option>
                <option value="Vitamin">🍊 Vitamin</option>
                <option value="Kortikosteroid">💉 Kortikosteroid</option>
                <option value="Diuretik">💧 Diuretik</option>
                <option value="Antihipertensi">❤️ Antihipertensi</option>
                <option value="Antidiabetes">🩸 Antidiabetes</option>
                <option value="Kolesterol">🫀 Kolesterol</option>
                <option value="Salep">🧴 Salep</option>
                <option value="Herbal">🌿 Herbal</option>
                <option value="Lainnya">📦 Lainnya</option>
              </select>
              <input
                name="harga"
                type="number"
                placeholder="Harga"
                value={medicineForm.harga}
                onChange={handleMedicineChange}
                className="border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
              <input
                name="stok"
                type="number"
                placeholder="Stok"
                value={medicineForm.stok}
                onChange={handleMedicineChange}
                className="border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
              <textarea
                name="deskripsi"
                placeholder="Deskripsi"
                value={medicineForm.deskripsi}
                onChange={handleMedicineChange}
                className="border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 md:col-span-2"
                rows="2"
              />
              <button
                type="submit"
                className="md:col-span-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-semibold transition shadow-md shadow-emerald-200 hover:shadow-lg"
              >
                💾 Simpan Obat
              </button>
            </form>

            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-emerald-600">📋</span> Daftar Obat
            </h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto"></div>
                <p className="text-gray-400 mt-2">Memuat data...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Nama Obat
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Kategori
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Harga
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Stok
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicines.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-6 text-gray-400"
                        >
                          Belum ada obat
                        </td>
                      </tr>
                    ) : (
                      medicines.map((medicine) => (
                        <tr
                          key={medicine.id}
                          className="border-b hover:bg-emerald-50 transition"
                        >
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {medicine.nama_obat}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {medicine.kategori}
                          </td>
                          <td className="px-4 py-3 text-emerald-600 font-medium">
                            Rp {formatRupiah(medicine.harga)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-lg text-sm font-medium ${
                                medicine.stok < 10
                                  ? "bg-red-100 text-red-700"
                                  : medicine.stok < 50
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-green-100 text-green-700"
                              }`}
                            >
                              {medicine.stok}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              {/* 🔴 TOMBOL EDIT STOK */}
                              <button
                                onClick={() => handleEditStock(medicine)}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                              >
                                ✏️ Stok
                              </button>
                              <button
                                onClick={() => deleteMedicine(medicine.id)}
                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* KELOLA USER */}
        {activeTab === "users" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-emerald-600">👥</span> Daftar User / Pasien
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Nama
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      No Telepon
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Ubah Role
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center py-6 text-gray-400"
                      >
                        Belum ada user
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b hover:bg-emerald-50 transition"
                      >
                        <td className="px-4 py-3 text-xs text-gray-500 font-mono">
                          {user.id?.slice(0, 8)}...
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {user.nama}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {user.email}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              user.role === "admin"
                                ? "bg-red-100 text-red-800"
                                : user.role === "dokter"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {user.nomor_telepon || "-"}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={user.role}
                            onChange={(e) =>
                              updateUserRole(user.id, e.target.value)
                            }
                            className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          >
                            <option value="pasien">Pasien</option>
                            <option value="dokter">Dokter</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PENGAJUAN DOKTER */}
        {activeTab === "applications" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-emerald-600">📋</span> Pengajuan Menjadi
                Dokter
              </h3>
              <div className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-xl">
                Total: {applications.length} pengajuan
              </div>
            </div>
            {applications.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-3">📭</div>
                <p className="text-gray-400">Belum ada pengajuan dokter</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentApplications.map((app) => (
                    <div
                      key={app.id}
                      className={`border-2 rounded-2xl p-5 transition-all hover:shadow-xl ${
                        app.status === "pending"
                          ? "border-yellow-400 bg-yellow-50/50"
                          : app.status === "approved"
                            ? "border-green-400 bg-green-50/50"
                            : "border-red-400 bg-red-50/50"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="text-lg font-bold text-gray-800">
                            {app.nama_dokter}
                          </h4>
                          <p className="text-emerald-600 text-sm font-medium">
                            {app.spesialis}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusBadge(app.status)}`}
                        >
                          {getStatusText(app.status)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                        <div>
                          <p className="text-gray-400 text-xs">💰 Biaya</p>
                          <p className="font-semibold text-green-600">
                            Rp {formatRupiah(app.biaya_konsultasi)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs">📅 Jadwal</p>
                          <p className="font-semibold text-sm">
                            {app.jadwal_praktik}
                          </p>
                        </div>
                      </div>
                      <div className="mb-3 p-3 bg-white/70 rounded-xl">
                        <p className="text-gray-400 text-xs">👤 Pengaju</p>
                        <p className="font-medium text-sm">
                          {app.profiles?.nama} ({app.profiles?.email})
                        </p>
                      </div>
                      <div className="mb-4 p-3 bg-white/70 rounded-xl">
                        <p className="text-gray-400 text-xs">📆 Waktu</p>
                        <p className="font-medium text-sm">
                          {formatDate(app.created_at)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          ⏰ {formatTime(app.created_at)}
                        </p>
                      </div>
                      {app.status === "rejected" && app.pesan_penolakan && (
                        <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-200">
                          <p className="text-red-500 text-xs font-medium">
                            ❌ Alasan Penolakan
                          </p>
                          <p className="text-red-600 text-sm">
                            {app.pesan_penolakan}
                          </p>
                        </div>
                      )}
                      {app.status === "pending" && (
                        <div className="flex gap-3 mt-3 pt-3 border-t border-gray-200">
                          <button
                            onClick={() => handleApprove(app.id)}
                            disabled={processing === app.id}
                            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50 shadow-md hover:shadow-lg"
                          >
                            {processing === app.id ? "⏳..." : "✅ Setujui"}
                          </button>
                          <button
                            onClick={() => handleReject(app.id)}
                            disabled={processing === app.id}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50"
                          >
                            {processing === app.id ? "⏳..." : "❌ Tolak"}
                          </button>
                        </div>
                      )}
                      {app.status === "approved" && (
                        <div className="mt-3 p-3 bg-green-100 rounded-xl text-center">
                          <p className="text-green-700 text-sm font-medium">
                            ✅ Pengajuan telah disetujui
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8 pt-4 border-t border-gray-200">
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                      className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition disabled:opacity-50"
                    >
                      ← Sebelumnya
                    </button>
                    <span className="text-sm text-gray-600">
                      Halaman {currentPage} dari {totalPages}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                      className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition disabled:opacity-50"
                    >
                      Selanjutnya →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* PEMBAYARAN */}
        {activeTab === "payments" && <AdminPayments />}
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

export default DashboardAdmin;
