import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CallNowFab } from "@/components/CallNowFab";

/**
 * Ad landing pages: logo and phone only. No navigation, so paid traffic has one
 * thing to do — request the quote.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header variant="lp" />
      <main id="main">{children}</main>
      <Footer variant="lp" />
      <CallNowFab />
    </>
  );
}
