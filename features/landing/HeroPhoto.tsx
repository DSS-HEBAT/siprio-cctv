import Image from 'next/image';
import hero from '@/hero.jpeg';

export function HeroPhoto() {
  return <figure className="hero-photo">
    <div className="hero-photo-frame">
      <Image
        src={hero}
        alt="Panorama Jatinangor"
        sizes="(max-width: 768px) 100vw, 1440px"
        priority
      />
    </div>
    <figcaption>
      <span>JATINANGOR · SUMEDANG</span>
    </figcaption>
  </figure>;
}
