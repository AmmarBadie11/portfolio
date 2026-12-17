// Temporary portrait project images: two placeholder screens stacked,
// so the carousel shows tall cards. Replace with real project covers.
import { makePlaceholderWork } from './placeholder-work.js';

export const SAMPLE_PROJECTS = [
  { title: 'Real estate platform', tag: 'UI/UX · Web design' },
  { title: 'Off-plan project landing', tag: 'Landing page · Front-end' },
  { title: 'Law firm website', tag: 'Web design · WordPress' },
  { title: 'Perfume store', tag: 'E-commerce · UI' },
  { title: 'Analytics dashboard', tag: 'Product design · SaaS' },
  { title: 'Booking app', tag: 'Mobile app · UI/UX' },
  { title: 'Buyer portal', tag: 'Web app · Front-end' },
];

export function makePortraitWork() {
  const src = makePlaceholderWork(SAMPLE_PROJECTS.length * 2);
  return SAMPLE_PROJECTS.map((p, i) => {
    const c = document.createElement('canvas');
    c.width = 540; c.height = 750;
    const g = c.getContext('2d');
    const a = src[i * 2].canvas, b = src[i * 2 + 1].canvas;
    // top screen fills the width, the second one sits below it
    g.drawImage(a, 0, 0, 540, 405);
    g.drawImage(b, 0, 405, 540, 405);
    return { ...p, href: '', image: c };   // set each project's page link here later
  });
}
