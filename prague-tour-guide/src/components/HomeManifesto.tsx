'use client';

/**
 * HomeManifesto — Zuzana's invitation quote between the homepage hero and the
 * tours. It sits in the sky above a foggy Charles Bridge; the photo dissolves
 * upwards into the paper ground.
 */

import React from 'react';
import { Kicker, Reveal, SHELL } from './site/SiteUI';
import { ResponsivePicture } from './site/ResponsivePicture';

const PHOTO = '/images/charles-bridge-morning-fog-statues-lamp-pixabay-original-name__wolfgang-1958-bridge-8325783_1920.jpg';
const FADE = 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 28%, #000 62%)';

export default function HomeManifesto({ de }: { de: boolean }) {
  return (
    <section className="hw-quote relative overflow-hidden text-center">
      <div className={`relative z-[1] pt-[clamp(4.5rem,10vh,7rem)] ${SHELL}`}>
        <Reveal>
          <Kicker center>{de ? 'Eine persönliche Einladung' : 'A personal invitation'}</Kicker>
          <p className="mx-auto mt-7 max-w-[56rem] font-italic text-[clamp(2rem,4.6vw,3.75rem)] italic leading-[1.14] tracking-[-0.01em] text-ink [text-wrap:balance]">
            {de
              ? <>„Prag ist eine vielschichtige Geschichte&nbsp;— <em className="text-burgundy">lassen Sie uns diese gemeinsam lesen.</em>“</>
              : <>“Prague is a layered story&nbsp;— <em className="text-burgundy">let us read it together.</em>”</>}
          </p>
          <div className="mt-7 font-sans text-[11px] uppercase tracking-[0.24em] text-ink-soft">Ing. Zuzana Manová</div>
        </Reveal>
      </div>
      {/* Below ~650px the 300px min height makes the cropped 16:9 photo paint ~533px wide. */}
      <ResponsivePicture
        src={PHOTO}
        alt=""
        sizes="(min-width: 652px) 115vw, 533px"
        className="hw-quote-photo pointer-events-none relative z-0 -mt-[clamp(1.5rem,4vw,4rem)] block h-[clamp(300px,46vw,640px)] w-full object-cover object-[50%_70%] mix-blend-multiply"
        style={{ maskImage: FADE, WebkitMaskImage: FADE }}
      />
    </section>
  );
}
