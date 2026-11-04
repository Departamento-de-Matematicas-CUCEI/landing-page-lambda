import About from "@/components/About"
import AmbientVideo from "@/components/AmbientVideo"
import Contact from "@/components/Contact"
import Hero from "@/components/Hero"
import Newsletter from "@/components/Newsletter"
import Research from "@/components/Research"
import Team from "@/components/Team"
import { useScreenAnimations } from "@/lib/anim"
import { HOME_META, useDocumentMeta } from "@/lib/meta"
import { useRevealObserver, useSnapOnSmallScreens } from "@/lib/motion"

/** The landing page: one screen per block (snap only on small screens). */
export default function Home() {
  useRevealObserver()
  useSnapOnSmallScreens()
  useScreenAnimations()
  useDocumentMeta(HOME_META)
  return (
    <main id="contenido" tabIndex={-1}>
      <Hero />
      <About />
      <Research media={<AmbientVideo name="investigacion-red" />} />
      <Team media={<AmbientVideo name="equipo-filamentos" />} />
      <Newsletter media={<AmbientVideo name="publicaciones-red" />} />
      <Contact media={<AmbientVideo name="contacto-particulas" />} />
    </main>
  )
}
