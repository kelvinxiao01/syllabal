import {
  NavBar,
  Hero,
  ProblemSection,
  EdgeSection,
  HowItWorks,
  Testimonials,
  Pricing,
  FAQ,
  Footer,
} from "@/components/landing";

export default function Home() {
  return (
    <>
      <NavBar />
      <main>
        <Hero />
        <ProblemSection />
        <EdgeSection />
        <HowItWorks />
        <Testimonials />
        <Pricing />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
