import "../styles/globals.css";
import { AppProvider } from "../context/AppProvider";
import Shell from "../components/layout/Shell";

export const metadata = {
  title: "PizzaCraft 3D · Build it. Bake it.",
  description: "A premium 3D pizza customizer and demonstration bill generator.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
