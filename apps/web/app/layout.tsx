import "./globals.css";

export const metadata = {
  title: "EventHub",
  description: "Next.js + Node.js full-stack event ticketing demo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
            <a href="/" className="font-semibold">EventHub</a>
            <nav className="flex gap-4 text-sm">
              <a className="hover:underline" href="/login">Login</a>
              <a className="hover:underline" href="/register">Register</a>
              <a className="hover:underline" href="/my-tickets">My Tickets</a>
              <a className="hover:underline" href="/organizer">Organizer</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4">{children}</main>
        <footer className="mt-10 border-t bg-white">
          <div className="mx-auto max-w-5xl p-4 text-xs text-gray-500">
            Built for GitHub portfolio — Next.js + Express + Prisma
          </div>
        </footer>
      </body>
    </html>
  );
}
