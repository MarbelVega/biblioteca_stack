import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser, isStaff } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Biblioteca UREAL", template: "%s · Biblioteca UREAL" },
  description: "Catálogo, solicitudes y préstamos de la biblioteca universitaria.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="es">
      <body>
        <header className="topbar">
          <div className="in">
            <Link href={user ? "/catalogo" : "/"} className="brand">Biblioteca UREAL</Link>
            {user && (
              <>
                <nav aria-label="Principal">
                  <Link href="/catalogo">Catálogo</Link>
                  <Link href="/mis-solicitudes">Mis solicitudes</Link>
                  {isStaff(user) && <Link href="/admin">Administración</Link>}
                </nav>
                <div className="who">
                  {user.picture && <img src={user.picture} alt="" width={28} height={28} referrerPolicy="no-referrer" />}
                  <span>{user.name ?? user.email} ({user.role})</span>
                  <form action="/auth/signout" method="post"><button className="small">Salir</button></form>
                </div>
              </>
            )}
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
