import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";

import img1 from "@/assets/1.jpg";
import img2 from "@/assets/2.jpg";
import img3 from "@/assets/3.jpg";
import img4 from "@/assets/4.jpeg";
import img5 from "@/assets/5.jpg";
import surabhi from "@/assets/surabhi.jpeg";

const IMAGES = [
  { src: img1, alt: "Image 1" },
  { src: img2, alt: "Image 2" },
  { src: img3, alt: "Image 3" },
  { src: img4, alt: "Image 4" },
  { src: img5, alt: "Image 5" },
  { src: surabhi, alt: "Surabhi" },
];

export default function TiltedGridHeroDemo() {
  return (
    <TiltedGridHero
    images={IMAGES}
    className="h-full w-full rounded-none border-0 bg-[radial-gradient(ellipse_at_top,#fde047_2%,#eef9fe_25%,#fdfefe_100%)]
"
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-between py-12 text-center">
        <div className="px-12"></div>
      </div>
    </TiltedGridHero>
  );
}