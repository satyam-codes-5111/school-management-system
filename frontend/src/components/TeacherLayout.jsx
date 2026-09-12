import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import TeacherSidebar from "./TeacherSidebar";
import TeacherTopbar from "./TeacherTopbar";

function TeacherLayout() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <TeacherSidebar
        isOpen={isOpen}
        setIsOpen={setIsOpen}
      />

      <div className="lg:ml-64">
        <TeacherTopbar setIsOpen={setIsOpen} />

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default TeacherLayout;
