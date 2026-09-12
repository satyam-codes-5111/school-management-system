import React, { useEffect, useMemo, useState } from "react";
import {
  IndianRupee,
  Receipt,
  CheckCircle,
  Clock,
  CreditCard,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000";

function MyFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================
  // FETCH STUDENT FEES
  // ============================================
  useEffect(() => {
    const fetchFees = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          setError("Login session expired. Please login again.");
          return;
        }

        const response = await fetch(`${API_URL}/api/student/fees`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch fees");
        }

        // Backend response compatibility
        const records = Array.isArray(result.fees)
          ? result.fees
          : Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.data?.fees)
              ? result.data.fees
              : [];

        setFees(records);
      } catch (err) {
        console.error("Fees Error:", err);
        setError(err.message || "Unable to load fee records.");
      } finally {
        setLoading(false);
      }
    };

    fetchFees();
  }, []);

  // ============================================
  // CALCULATIONS
  // ============================================
  const summary = useMemo(() => {
    const totalPaid = fees
      .filter((fee) => fee.status === "Paid")
      .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

    const totalPending = fees
      .filter((fee) => fee.status === "Pending" || fee.status === "Partial")
      .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

    const paidCount = fees.filter((fee) => fee.status === "Paid").length;

    const pendingCount = fees.filter(
      (fee) => fee.status === "Pending" || fee.status === "Partial",
    ).length;

    return {
      totalPaid,
      totalPending,
      paidCount,
      pendingCount,
    };
  }, [fees]);

  // ============================================
  // FORMAT CURRENCY
  // ============================================
  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // ============================================
  // FORMAT DATE
  // ============================================
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ============================================
  // STATUS
  // ============================================
  const getStatusStyle = (status) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700 border-green-200";

      case "Partial":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";

      case "Pending":
        return "bg-red-100 text-red-700 border-red-200";

      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // ============================================
  // LOADING
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gray-200 rounded-lg w-64"></div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="h-32 bg-gray-200 rounded-2xl"></div>
              <div className="h-32 bg-gray-200 rounded-2xl"></div>
            </div>

            <div className="h-80 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR
  // ============================================
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle className="text-red-600 mt-1" size={24} />

            <div>
              <h2 className="text-lg font-semibold text-red-700">
                Unable to load fee records
              </h2>

              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ========================================
            HEADER
        ======================================== */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            My Fees
          </h1>

          <p className="text-gray-500 mt-1">
            View your fee payments and payment history
          </p>
        </div>

        {/* ========================================
            SUMMARY CARDS
        ======================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Paid */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Paid</p>

                <h2 className="text-2xl font-bold text-gray-800 mt-2">
                  {formatCurrency(summary.totalPaid)}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">
              {summary.paidCount} successful payment
              {summary.paidCount !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Pending */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>

                <h2 className="text-2xl font-bold text-gray-800 mt-2">
                  {formatCurrency(summary.totalPending)}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <Clock size={24} className="text-red-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">
              {summary.pendingCount} pending/partial payment
              {summary.pendingCount !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Transactions</p>

                <h2 className="text-2xl font-bold text-gray-800 mt-2">
                  {fees.length}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Receipt size={24} className="text-blue-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">Total fee records</p>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Last Payment</p>

                <h2 className="text-lg font-bold text-gray-800 mt-2">
                  {fees.length > 0
                    ? formatDate(
                        fees
                          .slice()
                          .sort(
                            (a, b) =>
                              new Date(b.paymentDate) - new Date(a.paymentDate),
                          )[0]?.paymentDate,
                      )
                    : "—"}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <CalendarDays size={24} className="text-purple-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">Most recent payment</p>
          </div>
        </div>

        {/* ========================================
            FEE TABLE
        ======================================== */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Table Header */}
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <IndianRupee size={20} className="text-blue-600" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Fee Payment History
                </h2>

                <p className="text-sm text-gray-500">
                  All your recorded fee transactions
                </p>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {fees.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
                <Receipt size={30} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                No fee records found
              </h3>

              <p className="text-gray-500 text-sm mt-1">
                Your fee payment records will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      #
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Class
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Payment Method
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Remarks
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {fees.map((fee, index) => (
                    <tr
                      key={fee._id || index}
                      className="hover:bg-gray-50 transition"
                    >
                      {/* Number */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {index + 1}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <CalendarDays size={16} className="text-gray-400" />

                          {formatDate(fee.paymentDate)}
                        </div>
                      </td>

                      {/* Class */}
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-700">
                          {fee.className || "—"}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 font-semibold text-gray-800">
                          <IndianRupee size={16} />
                          {Number(fee.amount || 0).toLocaleString("en-IN")}
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <CreditCard size={16} className="text-gray-400" />

                          {fee.paymentMethod || "—"}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-semibold ${getStatusStyle(
                            fee.status,
                          )}`}
                        >
                          {fee.status === "Paid" && <CheckCircle size={13} />}

                          {fee.status === "Pending" && <Clock size={13} />}

                          {fee.status === "Partial" && <Clock size={13} />}

                          {fee.status || "Unknown"}
                        </span>
                      </td>

                      {/* Remarks */}
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-[220px]">
                        {fee.remarks || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ========================================
            INFORMATION
        ======================================== */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
          <div className="flex gap-3">
            <AlertCircle size={20} className="text-blue-600 mt-0.5" />

            <div>
              <h3 className="font-semibold text-blue-800">Fee Information</h3>

              <p className="text-sm text-blue-700 mt-1">
                This page displays fee transactions recorded by the
                administration. For any discrepancy in your fee records, please
                contact the school administration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyFees;
