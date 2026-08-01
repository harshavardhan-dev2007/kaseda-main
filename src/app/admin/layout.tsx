import Sidebar from '@/components/admin/layout/Sidebar';
import Topnav from '@/components/admin/layout/Topnav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0A0A0A] flex overflow-hidden">
      
      {/* Sidebar with framer motion (desktop & tablet) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Topnav />

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar relative z-10">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
        
        {/* Subtle background glow effect for luxury feel */}
        <div className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-kaseda-accent/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>
      </div>

    </div>
  );
}
