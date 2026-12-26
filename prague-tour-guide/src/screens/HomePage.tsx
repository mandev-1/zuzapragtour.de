'use client';

import React from 'react';
import Home from '../components/Home';
import HomeMobile from '../components/home-mobile/HomeMobile';

/** From 900px up Home, below that (phones, iPhone Duo) HomeMobile. Both ship in the same HTML. */
const HomePage: React.FC = () => (
  <>
    <div className="max-[899px]:hidden">
      <Home />
    </div>
    <div className="min-[900px]:hidden">
      <HomeMobile />
    </div>
  </>
);

export default HomePage;
