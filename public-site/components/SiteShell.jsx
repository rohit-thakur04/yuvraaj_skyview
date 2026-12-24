import Tide from './Tide';
import Header from './Header';
import Footer from './Footer';
import Intro from './Intro';
import VillasProvider from './Villas';
import { brief, getVillas } from '@/lib/data';
import '@/styles/buttons.css';
import '@/styles/shell.css';
import '@/styles/home.css';
import '@/styles/villas.css';
import '@/styles/pages.css';

// Everything around a page of the public website. The admin does without it.
const seen = "try{if(sessionStorage.getItem('seasky-intro'))document.documentElement.dataset.intro='done'}catch(e){}"; // skips the opening for the rest of the visit, before anything is painted

export default async function SiteShell({ children }) {
  const villas = (await getVillas()).map(brief);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: seen }} />
      <a className="skip" href="#main">Skip to the content</a>
      <VillasProvider villas={villas}>
        <Tide>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Tide>
      </VillasProvider>
      <Intro />
    </>
  );
}
