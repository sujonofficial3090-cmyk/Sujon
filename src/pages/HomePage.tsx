import HeroSection from '../components/HeroSection';
import StripsSection from '../components/StripsSection';
import AboutManifesto from '../components/AboutManifesto';
import PathwaysSection from '../components/PathwaysSection';
import SelectedWorkSection from '../components/SelectedWorkSection';
import WaveCanvasSection from '../components/WaveCanvasSection';
import TerminalSection from '../components/TerminalSection';
import ServicesSection from '../components/ServicesSection';
import AIShowcaseSection from '../components/AIShowcaseSection';
import ExperienceSection from '../components/ExperienceSection';
import ToolkitSection from '../components/ToolkitSection';
import ProcessSection from '../components/ProcessSection';
import TestimonialsSection from '../components/TestimonialsSection';
import BuildNotesSection from '../components/BuildNotesSection';
import ReachAndFinaleSection from '../components/ReachAndFinaleSection';

interface HomePageProps {
  motionPaused: boolean;
}

export default function HomePage({ motionPaused }: HomePageProps) {
  return (
    <>
      <HeroSection />
      <StripsSection />
      <AboutManifesto />
      <PathwaysSection />
      <SelectedWorkSection />
      <WaveCanvasSection motionPaused={motionPaused} />
      <TerminalSection />
      <ServicesSection />
      <AIShowcaseSection />
      <ExperienceSection />
      <ToolkitSection motionPaused={motionPaused} />
      <ProcessSection />
      <TestimonialsSection />
      <BuildNotesSection />
      <ReachAndFinaleSection motionPaused={motionPaused} />
    </>
  );
}
