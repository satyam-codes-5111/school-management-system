import React, { useEffect, useState } from "react";
import { BookOpen, Users, MapPin, Loader2 } from "lucide-react";
import { getAuthHeader } from "../utils/auth";

function MyClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/teachers/my-classes",
        {
          headers: getAuthHeader(),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load classes");
      }

      setClasses(result.classes || []);
    } catch (error) {
      console.error("My Classes Error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          My Classes
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Classes assigned to you
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {classes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <BookOpen className="mx-auto mb-4 h-12 w-12 text-slate-400" />

          <h2 className="text-lg font-semibold text-slate-800">
            No Classes Assigned
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            No class has been assigned to you yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((item) => (
            <div
              key={item._id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="rounded-lg bg-indigo-50 p-3">
                  <BookOpen className="h-6 w-6 text-indigo-600" />
                </div>

                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  Assigned
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {item.name}
              </h2>

              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-slate-400" />
                  <span>
                    {item.students || 0} Students
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>
                    Room: {item.room || "Not assigned"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyClasses;