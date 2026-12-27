import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Phone, MessageCircle } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CategoryPage from './pages/CategoryPage';
import ContactPage from './pages/ContactPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { BRAND, PROPERTY_CATEGORIES, getWhatsAppUrl } from './config/brand';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#F7F3EA] text-[#142822]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />

              <Route
                path="/agricultural-lands"
                element={
                  <CategoryPage
                    title="Agricultural Lands"
                    subtitle="Irrigated lands, dry lands, plantation lands, and large village agricultural estates across Vikarabad, Telangana & AP (10 Guntas to 300+ Acres)."
                    subtypes={PROPERTY_CATEGORIES[0].subtypes}
                    matchCategory="Agricultural & Farm Lands"
                  />
                }
              />
              <Route
                path="/farm-lands"
                element={
                  <CategoryPage
                    title="Farm Lands"
                    subtitle="Fertile red-soil farm lands, mango/sandalwood plantations, and weekend farmstead retreats (10 Guntas to 300+ Acres)."
                    subtypes={['Farm Lands', 'Plantation Lands', 'Irrigated Lands', 'Farm Houses']}
                    matchTypeKeywords={['farm', 'plantation', 'irrigated']}
                  />
                }
              />
              <Route
                path="/residential-properties"
                element={
                  <CategoryPage
                    title="Residential Properties"
                    subtitle="Open plots, independent houses, villas, apartments, duplex homes, and luxury residences (150 Sq. Yds to 4,500+ Sq. Ft)."
                    subtypes={PROPERTY_CATEGORIES[1].subtypes}
                    matchCategory="Residential Properties"
                  />
                }
              />
              <Route
                path="/villas-apartments"
                element={
                  <CategoryPage
                    title="Villas & Apartments"
                    subtitle="Gated luxury villas, duplex houses, independent residences, and modern apartments (1,200 Sq. Ft – 4,500+ Sq. Ft & 200–500+ Sq. Yds)."
                    subtypes={['Villas', 'Apartments', 'Duplex Houses', 'Independent Houses', 'Luxury Homes']}
                    matchTypeKeywords={['villa', 'duplex', 'apartment', 'house']}
                  />
                }
              />
              <Route
                path="/open-plots"
                element={
                  <CategoryPage
                    title="Open Plots"
                    subtitle="HMDA, DTCP, and RERA approved residential open plots ready for immediate construction and registration (150 – 1,000+ Sq. Yds)."
                    subtypes={['Open Plots', 'Residential Plots', 'HMDA / DTCP Approved Layout Properties']}
                    matchTypeKeywords={['open plot', 'plot']}
                  />
                }
              />
              <Route
                path="/commercial-properties"
                element={
                  <CategoryPage
                    title="Commercial Properties"
                    subtitle="Commercial lands, highway frontage plots, shopping complex sites, industrial lands, and city commercial properties (Sq. Yds, Sq. Ft & Acres)."
                    subtypes={PROPERTY_CATEGORIES[2].subtypes}
                    matchCategory="Commercial Properties"
                  />
                }
              />
              <Route
                path="/venture-development-lands"
                element={
                  <CategoryPage
                    title="Venture Development Lands"
                    subtitle="Residential & commercial venture development lands, layout lands, and HMDA/DTCP investment parcels (2 Acres to 300+ Acres)."
                    subtypes={PROPERTY_CATEGORIES[3].subtypes}
                    matchCategory="Venture Development Lands"
                  />
                }
              />
              <Route
                path="/bulk-land-deals"
                element={
                  <CategoryPage
                    title="Bulk Land Deals (10 to 300+ Acres)"
                    subtitle="Contiguous bulk land parcels from 10 Acres up to 300+ Acres for townships, industries, and institutional investors."
                    subtypes={['10 Acres', '20 Acres', '50 Acres', '100 Acres', '200 Acres', '300+ Acres']}
                    matchTypeKeywords={['bulk', '120 acres', 'venture']}
                    minAcres={10}
                  />
                }
              />
              <Route
                path="/featured-properties"
                element={
                  <CategoryPage
                    title="Featured Properties"
                    subtitle="Handpicked agricultural, residential, commercial, and bulk land opportunities curated by VK Real Estates."
                    subtypes={['10 Guntas to 300+ Acres', 'Telangana & Andhra Pradesh']}
                    featuredOnly
                  />
                }
              />

              <Route path="/contact" element={<ContactPage />} />
              <Route path="/properties/:id" element={<PropertyDetailsPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminDashboardPage />
                  </ProtectedAdminRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
          <FloatingWhatsApp />

          {/* Mobile Quick Call & WhatsApp Bar */}
          <div className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#d4af37]/40 bg-[#0E3B2E]/95 p-2 shadow-2xl backdrop-blur-lg md:hidden">
            <a
              href={BRAND.phoneHref}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8891e] py-2.5 text-xs font-bold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {BRAND.phoneDisplay}
            </a>
            <a
              href={getWhatsAppUrl('Hello VK REAL ESTATES, I have a property inquiry.')}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-900/60 py-2.5 text-xs font-bold text-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
