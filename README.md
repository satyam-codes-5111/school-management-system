# 🎓 School Management System

A full-stack **School Management System** designed to manage students, teachers, classes, subjects, attendance, fees, marks, and role-based portals through a modern web application.

The project is built using **React.js, Node.js, Express.js, MongoDB, and JWT authentication**.

---

## 📌 Project Overview

The School Management System provides separate dashboards and features for:

* 👨‍💼 **Admin**
* 👨‍🏫 **Teacher**
* 👨‍🎓 **Student**

Each user gets access only to the features allowed for their role.

The system helps schools manage academic and administrative activities from a single platform.

---

## ✨ Features

### 👨‍💼 Admin Panel

Admin can manage the complete school system.

* Admin Dashboard
* Student Management
* Teacher Management
* Class Management
* Subject Management
* Attendance Management
* Fee Management
* Assignment Management
* Admin Profile
* Add/Edit/Delete Students
* Add/Edit/Delete Teachers
* Add/Edit/Delete Classes
* Add/Edit/Delete Subjects
* View school statistics

---

### 👨‍🏫 Teacher Portal

Teachers can manage their academic activities.

* Teacher Dashboard
* Teacher Profile
* My Classes
* My Students
* My Subjects
* Take Attendance
* Attendance History
* Enter Marks
* Marks History

---

### 👨‍🎓 Student Portal

Students can view their academic information.

* Student Dashboard
* Student Profile
* My Subjects
* My Attendance
* My Fees
* Academic information

---

## 🔐 Authentication & Security

The application includes role-based authentication.

### Authentication Features

* JWT-based authentication
* Protected routes
* Role-based access control
* Password hashing using bcrypt
* Login system
* Forgot Password
* OTP verification
* Password reset
* Authorization middleware

### User Roles

```text
Admin
Teacher
Student
```

Unauthorized users cannot access protected pages or APIs.

---

## 🛠️ Technology Stack

### Frontend

* React.js
* React Router
* JavaScript
* CSS
* Vite
* Lucide React Icons

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcryptjs

### Development Tools

* Visual Studio Code
* Git
* GitHub
* Thunder Client / Postman

---

## 📂 Project Structure

```text
School Management System/
│
├── backend/
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── attendanceController.js
│   │   ├── authController.js
│   │   ├── classController.js
│   │   ├── dashboardController.js
│   │   ├── feeController.js
│   │   ├── studentController.js
│   │   ├── studentPortalController.js
│   │   ├── subjectController.js
│   │   ├── teacherController.js
│   │   └── teacherDashboardController.js
│   │
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   ├── authMiddleware.js
│   │   └── teacherMiddleware.js
│   │
│   ├── models/
│   │   ├── Attendance.js
│   │   ├── Class.js
│   │   ├── Fee.js
│   │   ├── PasswordReset.js
│   │   ├── Subject.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── authRoutes.js
│   │   ├── classRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── feeRoutes.js
│   │   ├── studentPortalRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── subjectRoutes.js
│   │   └── teacherRoutes.js
│   │
│   ├── scripts/
│   │   └── createAdmin.js
│   │
│   ├── utils/
│   │   └── generateEmail.js
│   │
│   ├── package.json
│   └── server.js
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   │
│   │   ├── Adminpages/
│   │   │   ├── assignments/
│   │   │   ├── attendance/
│   │   │   ├── classes/
│   │   │   ├── fees/
│   │   │   ├── students/
│   │   │   ├── subjects/
│   │   │   ├── teachers/
│   │   │   ├── AdminProfile.jsx
│   │   │   └── DashboardAdmin.jsx
│   │   │
│   │   ├── components/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── AdminTopbar.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── StudentSidebar.jsx
│   │   │   ├── StudentTopbar.jsx
│   │   │   ├── TeacherLayout.jsx
│   │   │   ├── TeacherSidebar.jsx
│   │   │   ├── TeacherTopbar.jsx
│   │   │   └── VerifyOTP.jsx
│   │   │
│   │   ├── studentPages/
│   │   │   ├── OurAttendance.jsx
│   │   │   ├── OurDashboard.jsx
│   │   │   ├── OurFees.jsx
│   │   │   ├── OurProfile.jsx
│   │   │   ├── OurSubjects.jsx
│   │   │   └── StudentLayout.jsx
│   │   │
│   │   ├── teacherPages/
│   │   │   ├── AttendanceHistory.jsx
│   │   │   ├── EnterMarks.jsx
│   │   │   ├── MarksHistory.jsx
│   │   │   ├── MyClasses.jsx
│   │   │   ├── MyStudents.jsx
│   │   │   ├── MySubjects.jsx
│   │   │   ├── TakeAttendance.jsx
│   │   │   ├── TeacherDashboard.jsx
│   │   │   └── TeacherProfile.jsx
│   │   │
│   │   ├── utils/
│   │   │   └── auth.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## ⚙️ Requirements

Before running the project, install:

* Node.js
* npm
* MongoDB / MongoDB Atlas
* Git

Check Node.js installation:

```bash
node --version
```

Check npm:

```bash
npm --version
```

---

# 🚀 Installation & Setup

## 1. Clone the Repository

```bash
git clone https://github.com/satyam-codes-5111/school-management-system.git
```

Go inside the project:

```bash
cd school-management-system
```

---

## 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` folder.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

> Never upload your `.env` file to GitHub.

Start the backend:

```bash
npm start
```

If the project uses the development script:

```bash
npm run dev
```

Backend will normally run on:

```text
http://localhost:5000
```

---

## 3. Create Admin Account

The project includes an admin creation script.

From the backend directory, run:

```bash
node scripts/createAdmin.js
```

Follow the terminal instructions if required.

---

## 4. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Vite will provide the local development URL, normally:

```text
http://localhost:5173
```

---

# 🔄 Application Flow

```text
                    ┌─────────────────┐
                    │      Login      │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Authentication  │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
         ┌─────────┐    ┌─────────┐    ┌─────────┐
         │  Admin  │    │ Teacher │    │ Student │
         └────┬────┘    └────┬────┘    └────┬────┘
              │              │              │
              ▼              ▼              ▼
         Admin Panel    Teacher Portal  Student Portal
              │              │              │
              ▼              ▼              ▼
          Manage         Academic       View Academic
          School         Activities     Information
```

---

# 🗄️ Database

The application uses **MongoDB** as its database.

Main collections/models include:

```text
Users
Classes
Subjects
Attendance
Fees
PasswordReset
```

Mongoose is used for database modelling and communication.

---

# 🔑 Role-Based Access

| Feature         | Admin | Teacher | Student |
| --------------- | :---: | :-----: | :-----: |
| Dashboard       |   ✅   |    ✅    |    ✅    |
| Manage Students |   ✅   |    ❌    |    ❌    |
| Manage Teachers |   ✅   |    ❌    |    ❌    |
| Manage Classes  |   ✅   |   View  |    ❌    |
| Manage Subjects |   ✅   |   View  |   View  |
| Take Attendance |   ✅   |    ✅    |    ❌    |
| View Attendance |   ✅   |    ✅    |    ✅    |
| Enter Marks     |   ✅   |    ✅    |    ❌    |
| View Marks      |   ✅   |    ✅    |    ✅    |
| Manage Fees     |   ✅   |    ❌    |   View  |
| Profile         |   ✅   |    ✅    |    ✅    |

---

# 🔒 Security

The application follows basic security practices including:

* JWT authentication
* Password hashing
* Protected API routes
* Role-based authorization
* Environment variables for sensitive configuration
* `.gitignore` for private configuration files

---

# 🧪 Testing

The application can be tested using:

* Browser
* Thunder Client
* Postman
* REST API requests

Test the major flows:

```text
Admin Login
      ↓
Admin Dashboard
      ↓
Create Student
      ↓
Create Teacher
      ↓
Create Class
      ↓
Create Subject
      ↓
Teacher Login
      ↓
Take Attendance
      ↓
Enter Marks
      ↓
Student Login
      ↓
View Attendance / Fees / Subjects
```

---

# 🖥️ Screens / Modules

### Admin

* Admin Dashboard
* Student Management
* Teacher Management
* Class Management
* Subject Management
* Attendance
* Fees
* Assignments
* Admin Profile

### Teacher

* Teacher Dashboard
* My Classes
* My Students
* My Subjects
* Take Attendance
* Attendance History
* Enter Marks
* Marks History
* Teacher Profile

### Student

* Student Dashboard
* Student Profile
* Subjects
* Attendance
* Fees

---

# 📈 Future Improvements

Possible future enhancements:

* Online fee payment
* Parent portal
* Result generation
* Report card PDF
* Timetable management
* Examination management
* Notifications
* Email notifications
* SMS notifications
* School announcements
* Advanced analytics
* Mobile application
* Cloud deployment

---

# 🤝 Contributing

Contributions are welcome.

To contribute:

```bash
git clone https://github.com/satyam-codes-5111/school-management-system.git
```

Create a new branch:

```bash
git checkout -b feature/new-feature
```

Make your changes and commit:

```bash
git add .
git commit -m "Add new feature"
```

Push your branch:

```bash
git push origin feature/new-feature
```

Then create a Pull Request on GitHub.

---

# 👨‍💻 Developer

**Satyam Verma**

GitHub:

https://github.com/satyam-codes-5111

---

# 📄 License

This project is developed for educational and project purposes.

---

## ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

**School Management System — Manage. Educate. Grow.**
