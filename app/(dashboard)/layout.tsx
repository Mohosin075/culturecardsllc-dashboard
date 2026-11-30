import Sidebar from "@/app/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-zinc-100 lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col pt-14 lg:pt-0">
        <div className="mx-auto w-full max-w-[1520px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
