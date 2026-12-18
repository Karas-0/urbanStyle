import { Outlet } from 'react-router-dom';
import { Navigation } from './Navigation';
import { Footer } from './Footer';

// Navigation height: 72px on mobile, 80px (h-20) on md+
// Pages that need offset handle it individually with pt-[72px] md:pt-20
// to allow the hero section to bleed under the nav correctly.
export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0A]">
      <Navigation />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
