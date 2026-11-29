import Header from "@/components/Organisms/Header";
import Footer from "@/components/Organisms/Footer";
import { FlashMessageProvider } from "@/components/Providers/FlashMessageProvider";

/**
 * Layout of the signed-in pages: header, content, footer.
 * The first focusable element is a link that skips the header (WCAG 2.4.1), visible only when it
 * has the focus. On small screens the content uses the whole width.
 * The provider shares the confirmation message (see FlashMessageProvider) with every page below.
 */
function AppLayout({ children } : { children: React.ReactNode }) {
    return(
        <FlashMessageProvider>
            <div className="min-h-screen flex flex-col">
                <a
                    href="#contenu"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-btn focus:bg-dark focus:px-4 focus:py-3 focus:text-white"
                >
                    Aller au contenu
                </a>
                <Header />
                <main id="contenu" tabIndex={-1} className="flex w-full max-w-360 flex-1 flex-col self-center bg-page px-4 py-6 mb-10 md:mt-10 md:mb-20 md:w-10/12 md:p-10">{children}</main>
                <Footer />
            </div>
        </FlashMessageProvider>
    );
}

export default AppLayout;
