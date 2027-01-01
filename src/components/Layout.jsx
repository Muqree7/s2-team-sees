import { Outlet } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import OfflineBanner from './OfflineBanner.jsx'

export default function Layout() {
  return (
    <>
      <Header />
      <OfflineBanner />
      <main className="container">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}