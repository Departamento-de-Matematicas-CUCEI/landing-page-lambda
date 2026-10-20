import About from "./components/About"
import AmbientVideo from "./components/AmbientVideo"
import Contact from "./components/Contact"
import Footer from "./components/Footer"
import GradientDefs from "./components/GradientDefs"
import Header from "./components/Header"
import Hero from "./components/Hero"
import Publications from "./components/Publications"
import Research from "./components/Research"
import Team from "./components/Team"
import { useScreenAnimations } from "./lib/anim"
import { useRevealObserver, useSnapWhenFits } from "./lib/motion"

export default function App() {
  useRevealObserver()
  useSnapWhenFits()
  useScreenAnimations()
  return (
    <>
      <GradientDefs />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <About />
        <Research media={<AmbientVideo name="investigacion-red" />} />
        <Team media={<AmbientVideo name="equipo-filamentos" />} />
        <Publications media={<AmbientVideo name="publicaciones-red" />} />
        <Contact media={<AmbientVideo name="contacto-particulas" />} />
      </main>
      <Footer />
    </>
  )
}
