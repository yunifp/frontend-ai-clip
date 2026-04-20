import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import Pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import SuperadminDashboard from '@/pages/admin/SuperadminDashboard';
import ClipperGenerator from '@/pages/clipper/ClipperGenerator';
import ClipperEditor from '@/pages/clipper/EditorWorkspace';
import ClipperLibrary from '@/pages/clipper/ClipperLibrary';

// Import Layout & Middleware
import ProtectedRoute from '@/routes/ProtectedRoute';
import DashboardLayout from '@/components/layouts/DashboardLayout';


// Placeholder Pages (Bisa dipindah ke file tersendiri nanti)
const Unauthorized = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="p-8 text-center bg-white rounded-xl shadow-sm border border-slate-100">
      <h1 className="text-2xl font-bold text-red-500">Akses Ditolak</h1>
      <p className="text-slate-600 mt-2">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
      <button
        onClick={() => window.history.back()}
        className="mt-4 text-blue-600 hover:underline font-medium"
      >
        Kembali
      </button>
    </div>
  </div>
);

const CustomerDashboard = () => <div className="p-4"><h1>Dashboard Customer</h1><p>Selamat datang di area klien.</p></div>;
const CSDashboard = () => <div className="p-4"><h1>Dashboard Customer Service</h1><p>Kelola tiket dan order di sini.</p></div>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* PROTECTED ROUTES */}
        <Route element={<DashboardLayout />}>

          {/* --- SHARED ROUTES (Bisa diakses SEMUA Role) --- */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER', 'CUSTOMER_SERVICE', 'ADMIN', 'SUPERADMIN']} />}>
            <Route path="/clipper/generate" element={<ClipperGenerator />} />
            <Route path="/clipper/editor" element={<ClipperEditor />} />
            <Route path="/clipper/library" element={<ClipperLibrary />} />

          </Route>

          {/* --- ROLE SPECIFIC ROUTES --- */}

          {/* Role: CUSTOMER ONLY */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="/dashboard" element={<CustomerDashboard />} />
          </Route>

          {/* Role: CS & ABOVE */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER_SERVICE', 'ADMIN', 'SUPERADMIN']} />}>
            <Route path="/cs/dashboard" element={<CSDashboard />} />
          </Route>

          {/* Role: ADMIN & SUPERADMIN */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERADMIN']} />}>
            <Route path="/admin/dashboard" element={<SuperadminDashboard />} />
          </Route>

          {/* Role: SUPERADMIN ONLY */}
          <Route element={<ProtectedRoute allowedRoles={['SUPERADMIN']} />}>
            <Route path="/superadmin/users" element={<div className="p-4">Kelola Semua Pengguna</div>} />
            <Route path="/superadmin/logs" element={<div className="p-4">System Audit Logs</div>} />
          </Route>

        </Route>

        <Route path="*" element={<div className="p-20 text-center text-2xl font-bold">404 - Halaman Tidak Ditemukan</div>} />
      </Routes>
    </BrowserRouter>
  );
}