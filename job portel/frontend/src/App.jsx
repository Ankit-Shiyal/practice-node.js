import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyApplications from "./pages/MyApplications";
import AddJob from "./pages/AddJob";
import EditJob from "./pages/EditJob";
import MyJobs from "./pages/MyJobs";
import JobApplicants from "./pages/JobApplicants";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/my-applications" element={<ProtectedRoute allowedRoles={["candidate"]}><MyApplications /></ProtectedRoute>} />
          <Route path="/add-job" element={<ProtectedRoute allowedRoles={["recruiter"]}><AddJob /></ProtectedRoute>} />
          <Route path="/edit-job/:id" element={<ProtectedRoute allowedRoles={["recruiter"]}><EditJob /></ProtectedRoute>} />
          <Route path="/my-jobs" element={<ProtectedRoute allowedRoles={["recruiter"]}><MyJobs /></ProtectedRoute>} />
          <Route path="/applicants/:jobId" element={<ProtectedRoute allowedRoles={["recruiter", "admin"]}><JobApplicants /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route
            path="*"
            element={
              <div className="container py-5 text-center">
                <h2>404 - Page Not Found</h2>
                <Link to="/" className="btn btn-primary mt-2">Go Home</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
