import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Loader2, IndianRupee } from "lucide-react";

const API_URL = "http://localhost:5000/api";

function AddPayment() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    student: "",
    className: "",
    amount: "",
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "Cash",
    status: "Paid",
    remarks: "",
  });

  // ==========================================
  // GET STUDENTS
  // ==========================================
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students");
      }

      const studentList = Array.isArray(data)
        ? data
        : data.students || data.data || [];

      setStudents(studentList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingStudents(false);
    }
  };

  // ==========================================
  // INPUT CHANGE
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Student select change hone par class bhi auto-fill
    if (name === "student") {
      const selectedStudent = students.find((student) => student._id === value);

      setFormData((prev) => ({
        ...prev,
        student: value,
        className: selectedStudent?.className || "",
      }));
    }
  };

  // ==========================================
  // SUBMIT PAYMENT
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.student) {
      setError("Please select a student.");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      // ==========================================
      // IMPORTANT:
      // Selected student ka complete object find karo
      // ==========================================
      const selectedStudent = students.find(
        (student) => student._id === formData.student,
      );

      if (!selectedStudent) {
        throw new Error("Selected student not found.");
      }

      // ==========================================
      // CORRECT PAYLOAD
      // ==========================================
      const paymentData = {
        // MongoDB Student ObjectId
        student: selectedStudent._id,

        // Student name
        studentName: selectedStudent.name,

        className: formData.className,

        amount: Number(formData.amount),

        paymentDate: formData.paymentDate,

        paymentMethod: formData.paymentMethod,

        status: formData.status,

        remarks: formData.remarks,
      };

      console.log("Payment Payload:", paymentData);

      const response = await fetch(`${API_URL}/fees`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add payment");
      }

      alert("Fee payment added successfully.");

      navigate("/admin/fees");
    } catch (err) {
      console.error("Add Payment Error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* ==========================================
          HEADER
      ========================================== */}
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => navigate("/admin/fees")}
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">Add Fee Payment</h1>

          <p className="text-sm text-slate-500">
            Add a new student fee payment
          </p>
        </div>
      </div>

      {/* ==========================================
          ERROR
      ========================================== */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ==========================================
          FORM
      ========================================== */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* STUDENT */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Student *
            </label>

            <select
              name="student"
              value={formData.student}
              onChange={handleChange}
              disabled={loadingStudents}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              required
            >
              <option value="">
                {loadingStudents ? "Loading students..." : "Select Student"}
              </option>

              {students.map((student) => (
                <option key={student._id} value={student._id}>
                  {student.name}
                  {student.rollNumber ? ` - ${student.rollNumber}` : ""}
                </option>
              ))}
            </select>

            {/* ObjectId information */}
            {formData.student && (
              <p className="mt-2 text-xs text-slate-500">
                Student ID: {formData.student}
              </p>
            )}
          </div>

          {/* CLASS */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Class
            </label>

            <input
              type="text"
              name="className"
              value={formData.className}
              onChange={handleChange}
              placeholder="Class name"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* AMOUNT */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Amount *
            </label>

            <div className="relative">
              <IndianRupee
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                min="1"
                className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>
          </div>

          {/* PAYMENT DATE */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Payment Date
            </label>

            <input
              type="date"
              name="paymentDate"
              value={formData.paymentDate}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* PAYMENT METHOD */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Payment Method
            </label>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          {/* STATUS */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Status
            </label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
            </select>
          </div>

          {/* REMARKS */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Remarks
            </label>

            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              rows="4"
              placeholder="Optional remarks..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* ==========================================
            BUTTONS
        ========================================== */}
        <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate("/admin/fees")}
            className="px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || loadingStudents}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Payment
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddPayment;
