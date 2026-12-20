import type { Metadata,Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ритм · Личный планер",
  description: "План на день, календарь, привычки и цели.",
  icons: {icon:"/favicon.svg",apple:"/favicon.svg"},
  appleWebApp: {capable:true, title:"Ритм",statusBarStyle:"black-translucent"}
};
export const viewport:Viewport={width:"device-width",initialScale:1,themeColor:"#762e81",viewportFit:"cover"}
export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="ru"><body>{children}</body></html>
}
