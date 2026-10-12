import Approach from "./components/Approach"
import Collaboration from "./components/Collaboration"
import Contact from "./components/Contact"
import Footer from "./components/Footer"
import GradientDefs from "./components/GradientDefs"
import Header from "./components/Header"
import Hero from "./components/Hero"
import Lab from "./components/Lab"
import Purpose from "./components/Purpose"
import Research from "./components/Research"
import Team from "./components/Team"
import { useRevealObserver, useSnapWhenFits } from "./lib/motion"

export default function App() {
  useRevealObserver()
  useSnapWhenFits()
  return (
    <>
      <GradientDefs />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <Lab />
        <Research />
        <Approach />
        <Team />
        <Purpose />
        <Collaboration />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
