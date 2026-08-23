import PortfolioHero from "@/components/ui/portfolio-hero";
import Metrics from "@/components/sections/Metrics";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Engagements from "@/components/sections/Engagements";
import Walkthroughs from "@/components/sections/Walkthroughs";
import Certifications from "@/components/sections/Certifications";
import Recognition from "@/components/sections/Recognition";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";

export default function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PortfolioHero />
      <Metrics />
      <About />
      <Experience />
      <Engagements />
      <Walkthroughs />
      <Certifications />
      <Recognition />
      <Education />
      <Contact />
    </div>
  );
}
