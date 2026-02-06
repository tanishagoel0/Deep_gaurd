import React from 'react';
import Hero from '../components/Hero';
import ThreatMap from '../components/ThreatMap';

const Home = () => {
    return (
        <div className="home-page">
            <Hero />
            <ThreatMap />
        </div>
    );
};

export default Home;
