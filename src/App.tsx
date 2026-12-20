import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Solutions from './components/Solutions';
import FloorPlanPreview from './components/FloorPlanPreview';
import HowItWorks from './components/HowItWorks';
import LocationsPreview from './components/LocationsPreview';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import AuthModal from './components/AuthModal';
import InquiryModal from './components/InquiryModal';
import AccountDrawer from './components/AccountDrawer';
import ChefRequestModal from './components/ChefRequestModal';
import GmailHubDrawer from './components/GmailHubDrawer';
import SuperAdminPortalDrawer from './components/SuperAdminPortalDrawer';
import { FirebaseProvider } from './context/FirebaseContext';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <FirebaseProvider>
          <div className="min-h-screen bg-white text-revolut-dark font-sans">
            <Navbar />
            <main>
              <Hero />
              <Features />
              <HowItWorks />
              <Solutions />
              <FloorPlanPreview />
              <LocationsPreview />
            </main>
            <Footer />
            <AuthModal />
            <InquiryModal />
            <ChefRequestModal />
            <AccountDrawer />
            <GmailHubDrawer />
            <SuperAdminPortalDrawer />
          </div>
        </FirebaseProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
