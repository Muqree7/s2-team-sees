import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthProvider'
import { CartProvider } from './context/CartProvider'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import HomePage from './pages/HomePage'
import VendorPage from './pages/VendorPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import BecomeVendorPage from './pages/BecomeVendorPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'
import SeedPage from './pages/SeedPage'
import { FavouritesProvider } from './features/favourites/context/FavouritesProvider'
import FavouritesPage from './features/favourites/pages/FavouritesPage'
import {
  EasyOrderingPage,
  EasyOrderingProvider,
} from './features/easy-ordering'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <EasyOrderingProvider>
            <FavouritesProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="vendor/:id" element={<VendorPage />} />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="register" element={<RegisterPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="cart" element={<CartPage />} />
                    <Route path="orders" element={<OrdersPage />} />
                    <Route path="favourites" element={<FavouritesPage />} />
                    <Route path="settings" element={<EasyOrderingPage />} />
                    <Route
                      path="become-vendor"
                      element={<BecomeVendorPage />}
                    />
                  </Route>

                  <Route element={<RoleRoute roles={['vendor']} />}>
                    <Route path="dashboard" element={<DashboardPage />} />
                  </Route>

                  <Route element={<RoleRoute roles={['admin']} />}>
                    <Route path="admin" element={<AdminPage />} />
                  </Route>

                  {import.meta.env.DEV && (
                    <Route element={<RoleRoute roles={['admin']} />}>
                      <Route path="seed" element={<SeedPage />} />
                    </Route>
                  )}

                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </FavouritesProvider>
          </EasyOrderingProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
