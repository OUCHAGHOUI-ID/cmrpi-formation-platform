import React from 'react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/home/Navbar';
import Hero from '../components/home/Hero';
import Categories from '../components/home/Categories';
import PopularCourses from '../components/home/PopularCourses';
import WhyChooseUs from '../components/home/WhyChooseUs';
import Footer from '../components/home/Footer';
import Stats from '../components/home/Stats';
import Testimonials from '../components/home/Testimonials';
import News from '../components/home/News';
import QuickContact from '../components/home/QuickContact';

export default function Home() {
  return (
    <div className="home">
      <TopBar />
      <Navbar />
      <Hero />
      <Categories />
      <PopularCourses />
      <WhyChooseUs />
      <Stats />
      <Testimonials />
      <News />
      <QuickContact />
      <Footer />
    </div>
  );
}
