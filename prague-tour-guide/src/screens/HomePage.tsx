'use client';

import React from 'react';
import Home from '../components/Home';
import HomeMobile from '../components/home-mobile/HomeMobile';
import HomeMobileV2 from '../components/HomeMobileV2';

/**
 * From 900px up everyone sees Home. Below that (phones, iPhone Duo) the A/B
 * test decides (src/config/abTest.ts): `data-ab="b"` on <html> (set by the
 * ab-home edge function) shows HomeMobileV2, everyone else sees HomeMobile.
 * All of them ship in the same HTML. See home-ab.css.
 */
const HomePage: React.FC = () => (
  <>
    <div className="home-variant-a">
      <div className="max-[899px]:hidden">
        <Home />
      </div>
      <div className="min-[900px]:hidden">
        <HomeMobile />
      </div>
    </div>
    <div className="home-variant-b">
      <HomeMobileV2 />
    </div>
  </>
);

export default HomePage;
