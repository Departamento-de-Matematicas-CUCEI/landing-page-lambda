import Breath from "./components/Breath"
import GradientDefs from "./components/GradientDefs"
import Header from "./components/Header"
import Hero from "./components/Hero"
import ToneBackdrop from "./components/ToneBackdrop"
import { useRevealObserver } from "./lib/motion"

function Placeholder({ id, tone, bg, title }: { id?: string; tone: string; bg: string; title: string }) {
  return (
    <section id={id} className="tone-block pad-y" data-tone={tone} data-bg={bg}>
      <div className="shell">
        <h2 className="display">{title}</h2>
      </div>
    </section>
  )
}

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
      <main id="contenido">
        <Hero />
        <Placeholder id="laboratorio" tone="dark" bg="950" title="El laboratorio" />
        <Breath from="950" to="100" />
        <Placeholder tone="light" bg="100" title="Ficha" />
        <Placeholder id="investigacion" tone="light" bg="100" title="Investigación" />
        <Breath from="100" to="300" short />
        <Placeholder tone="mid" bg="300" title="Enfoque" />
        <Breath from="300" to="100" short curve="arc" />
        <Placeholder id="equipo" tone="light" bg="100" title="Equipo" />
        <Breath from="100" to="200" short curve="none" />
        <Placeholder tone="light" bg="200" title="Misión y visión" />
        <Breath from="200" to="900" accent />
        <Placeholder tone="dark" bg="900" title="Valores" />
        <Breath from="900" to="800" short curve="none" />
        <Placeholder id="colaboracion" tone="dark" bg="800" title="Colaboración" />
        <Breath from="800" to="900" short curve="none" />
        <Placeholder id="contacto" tone="dark" bg="900" title="Contacto" />
        <Breath from="900" to="950" short curve="none" />
      </main>
    </>
  )
}
