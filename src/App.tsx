import Approach from "./components/Approach"
import Breath from "./components/Breath"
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
import ToneBackdrop from "./components/ToneBackdrop"
import { useRevealObserver } from "./lib/motion"

export default function App() {
  useRevealObserver()
  return (
    <>
      <GradientDefs />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <ToneBackdrop />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <Lab />
        <Research />
        <Breath from="100" to="300" short />
        <Approach />
        <Breath from="300" to="100" short curve="arc" />
        <Team />
        <Breath from="100" to="200" short curve="none" />
        <Purpose />
        <Breath from="900" to="800" short curve="none" />
        <Collaboration />
        <Breath from="800" to="900" short curve="none" />
        <Contact />
        <Breath from="900" to="950" short curve="none" />
      </main>
      <Footer />
    </>
  )
}
