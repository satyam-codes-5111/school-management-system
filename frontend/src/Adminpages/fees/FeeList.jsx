import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  Eye,
  X,
  IndianRupee,
  RefreshCw,
  Receipt,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function FeeList() {
  const [fees, setFees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFee, setSelectedFee] = useState(null);
  const [deleteFee, setDeleteFee] = useState(null);

  const token = localStorage.getItem("token");

  const fetchFees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/fees`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch fees");
      }

      let feeList = [];

      if (Array.isArray(data)) {
        feeList = data;
      } else if (Array.isArray(data.fees)) {
        feeList = data.fees;
      } else if (Array.isArray(data.data)) {
        feeList = data.data;
      }

      setFees(feeList);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFees();
  }, []);

  const handleDelete = async () => {
    if (!deleteFee) return;

    try {
      const response = await fetch(`${API_URL}/fees/${deleteFee._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete payment");
      }

      setDeleteFee(null);
      fetchFees();
    } catch (err) {
      alert(err.message || "Unable to delete payment");
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStudentName = (student) => {
    if (!student) return "-";

    if (typeof student === "object") {
      return student.name || student.email || "-";
    }

    return student;
  };

  const filteredFees = fees.filter((fee) => {
    const text = search.toLowerCase();

    return (
      getStudentName(fee.studentName)
        ?.toString()
        .toLowerCase()
        .includes(text) ||
      fee.className?.toLowerCase().includes(text) ||
      fee.paymentMethod?.toLowerCase().includes(text) ||
      fee.status?.toLowerCase().includes(text)
    );
  });

  const totalAmount = fees.reduce(
    (sum, fee) => sum + Number(fee.amount || 0),
    0,
  );

  const paidAmount = fees
    .filter((fee) => fee.status?.toLowerCase() === "paid")
    .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

  const pendingAmount = fees
    .filter((fee) => fee.status?.toLowerCase() === "pending")
    .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Fees Management</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage student fee payments and payment records
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchFees}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/admin/fees/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Payment
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Collection</p>

              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                ₹{totalAmount.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <IndianRupee size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Paid Amount</p>

              <h2 className="mt-2 text-2xl font-bold text-green-600">
                ₹{paidAmount.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <Receipt size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending Amount</p>

              <h2 className="mt-2 text-2xl font-bold text-orange-600">
                ₹{pendingAmount.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <IndianRupee size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-lg">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search student, class, method or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Student
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Class
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Amount
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payment Date
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Method
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    Loading payment records...
                  </td>
                </tr>
              ) : filteredFees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <Receipt size={42} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-medium text-slate-600">
                      No payment records found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Add a payment to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredFees.map((fee) => (
                  <tr key={fee._id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {getStudentName(fee.studentName)}
                      </p>

                      <p className="text-xs text-slate-400">
                        ID: {fee._id?.slice(-6)}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {fee.className || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">
                        ₹{Number(fee.amount || 0).toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(fee.paymentDate)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                        {fee.paymentMethod || "-"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          fee.status?.toLowerCase() === "paid"
                            ? "bg-green-100 text-green-700"
                            : fee.status?.toLowerCase() === "pending"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {fee.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedFee(fee)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => setDeleteFee(fee)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-4 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
            Loading payment records...
          </div>
        ) : filteredFees.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <Receipt size={42} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">
              No payment records found
            </p>
          </div>
        ) : (
          filteredFees.map((fee) => (
            <div
              key={fee._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-slate-800">
                    {getStudentName(fee.studentName)}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {fee.className || "Class not specified"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    fee.status?.toLowerCase() === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {fee.status || "Unknown"}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Amount</p>

                  <p className="mt-1 font-bold text-slate-800">
                    ₹{Number(fee.amount || 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Date</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatDate(fee.paymentDate)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setSelectedFee(fee)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700"
                >
                  <Eye size={16} />
                  View
                </button>

                <button
                  onClick={() => setDeleteFee(fee)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm font-medium text-red-600"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View Modal */}
      {selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-800">
                Payment Details
              </h2>

              <button
                onClick={() => setSelectedFee(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-slate-400">Student</p>

                <p className="font-semibold text-slate-800">
                  {getStudentName(selectedFee.studentName)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Class</p>

                <p className="font-medium text-slate-700">
                  {selectedFee.className || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Amount</p>

                <p className="text-xl font-bold text-blue-600">
                  ₹{Number(selectedFee.amount || 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Payment Date</p>

                <p className="font-medium text-slate-700">
                  {formatDate(selectedFee.paymentDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Payment Method</p>

                <p className="font-medium text-slate-700">
                  {selectedFee.paymentMethod || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Status</p>

                <p className="font-medium text-slate-700">
                  {selectedFee.status || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              Delete Payment?
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete this payment record?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteFee(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeeList;
