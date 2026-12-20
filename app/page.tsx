import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { Header } from "@/components/layout/Header";
import { SectionRail } from "@/components/layout/SectionRail";
import { BackToTop } from "@/components/layout/BackToTop";
import { BottomBlur } from "@/components/layout/BottomBlur";
import { WaveBackground } from "@/components/layout/WaveBackground";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { BookingDialog } from "@/components/booking/BookingDialog";
import { Hero } from "@/components/hero/Hero";
import { IntroOverlay } from "@/components/intro/IntroOverlay";
import { Workspace } from "@/components/workspace/Workspace";
import { About } from "@/components/about/About";
import { BeyondCode } from "@/components/about/BeyondCode";
import { Resume } from "@/components/resume/Resume";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { Showcase } from "@/components/projects/Showcase";
import { Skills } from "@/components/skills/Skills";
import { Experience, Collaboration } from "@/components/experience/Experience";
import { Blogs } from "@/components/blogs/Blogs";
import { Contact } from "@/components/contact/Contact";
import { DrawingExperience } from "@/components/drawing/DrawingExperience";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: site.name,
      jobTitle: site.roles.join(", "),
      url: site.url,
      image: new URL(site.portrait.src, site.url).toString(),
      address: { "@type": "PostalAddress", addressRegion: "West Bengal", addressCountry: "IN" },
      sameAs: Object.values(site.socials).filter(Boolean),
      knowsAbout: skillGroups.flatMap((g) => g.skills.map((s) => s.name)),
    },
    hasPart: projects.map((p) => ({ "@type": "CreativeWork", name: p.title, description: p.description })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <WaveBackground />
      <Header />
      <SectionRail />
      <main id="main">
        {/* Landing intro: pins the hero while the overlay scrubs through it (desktop only). */}
        <div className="intro-pin relative">
          <Hero />
          <IntroOverlay />
        </div>
        <Workspace />
        <About />
        <Resume />
        <ProjectsSection />
        <Showcase />
        <Skills />
        <Experience />
        <Collaboration />
        <BeyondCode />
        <Blogs />
        <Contact />
      </main>
      <Footer />
      <BottomBlur />
      <BackToTop />
      <MotionProvider />
      <BookingDialog />
      <DrawingExperience />
    </>
  );
}
