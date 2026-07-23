import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../pages/admin/components/Sidebar';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 800;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
      if (!mobile) {
        setSidebarCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="lg:flex lg:min-h-screen">
        <Sidebar
          mobileOpen={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 xl:px-12">
          <div className="mx-auto w-full max-w-[1380px]">
            <Outlet
              context={{
                toggleSidebar: () => {
                  if (isMobile) {
                    setSidebarOpen((prev) => !prev);
                  } else {
                    setSidebarCollapsed((prev) => !prev);
                  }
                },
                sidebarCollapsed,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
