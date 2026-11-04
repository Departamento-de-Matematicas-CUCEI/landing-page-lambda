import { useEffect } from "react"
import { Route, Routes, useLocation, useNavigationType } from "react-router"
import Footer from "./components/Footer"
import GradientDefs from "./components/GradientDefs"
import Header from "./components/Header"
import { useSectionBlends } from "./lib/blend"
import Home from "./pages/Home"
import NewsletterDetail from "./pages/NewsletterDetail"
import NewsletterList from "./pages/NewsletterList"
import NotFound from "./pages/NotFound"

/** After an in-app navigation to a new page, start at the top (back/forward keep the browser's behaviour). */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const type = useNavigationType()
  useEffect(() => {
    if (type !== "POP" && !hash) window.scrollTo(0, 0)
  }, [pathname, hash, type])
  return null
}

export default function App() {
  useSectionBlends()
  return (
    <>
      <GradientDefs />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/newsletter" element={<NewsletterList />} />
        <Route path="/newsletter/:slug" element={<NewsletterDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}
