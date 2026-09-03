import React, { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../pages/apprenant/components/Sidebar'
import ApprenantHeader from '../pages/apprenant/components/ApprenantHeader'

export default function ApprenantLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 800;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
        setSidebarCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="lg:flex lg:min-h-screen lg:items-stretch">
        <Sidebar
          mobileOpen={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {
            (() => {
              const toggleSidebar = () => {
                if (isMobile) {
                  setSidebarOpen((prev) => !prev);
                } else {
                  setSidebarCollapsed((prev) => !prev);
                }
              };

              return (
                <>
                  <ApprenantHeader toggleSidebar={toggleSidebar} />

                  <div className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
                    <div className="mx-auto w-full max-w-[1380px]">
                      <div className="mt-6">
                        <Outlet
                          context={{
                            toggleSidebar,
                            sidebarCollapsed,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </>
              );
            })()
          }
        </main>
      </div>
    </div>
  )
}
