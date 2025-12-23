import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import MainLayout from '../components/common/Layout/MainLayout';

// 懒加载页面
const Login = lazy(() => import('../pages/auth/Login'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const BookManagement = lazy(() => import('../pages/admin/BookManagement'));
const ReaderManagement = lazy(() => import('../pages/admin/ReaderManagement'));
const BorrowManagement = lazy(() => import('../pages/admin/BorrowManagement'));
const Statistics = lazy(() => import('../pages/admin/Statistics'));
const ReaderDashboard = lazy(() => import('../pages/reader/Dashboard'));
const BookCatalog = lazy(() => import('../pages/reader/BookCatalog'));
const MyBorrowings = lazy(() => import('../pages/reader/MyBorrowings'));
const ReturnBook = lazy(() => import('../pages/reader/ReturnBook'));

const Loading = () => (
  <div className="loading-container">
    <Spin size="large" />
  </div>
);

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, isLoading, hasRole } = useAuth();

  if (isLoading) return <Loading />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !hasRole(roles)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Loading />;

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function Router() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* 公开路由 */}
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

            {/* 管理员路由 */}
            <Route path="/" element={<ProtectedRoute roles="ADMIN"><MainLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="books" element={<BookManagement />} />
              <Route path="readers" element={<ReaderManagement />} />
              <Route path="borrows" element={<BorrowManagement />} />
              <Route path="statistics" element={<Statistics />} />
            </Route>

            {/* 读者路由 */}
            <Route path="/reader" element={<ProtectedRoute roles="READER"><MainLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/reader/dashboard" replace />} />
              <Route path="dashboard" element={<ReaderDashboard />} />
              <Route path="catalog" element={<BookCatalog />} />
              <Route path="borrowings" element={<MyBorrowings />} />
              <Route path="return" element={<ReturnBook />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default Router;
