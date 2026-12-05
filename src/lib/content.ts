import { getCollection } from 'astro:content';

export const getCases = async () => (await getCollection('cases')).sort((a, b) => a.data.order - b.data.order);

export const getPosts = async () =>
  (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => +b.data.date - +a.data.date);

export const day = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const profile = {
  github: 'https://github.com/Nihar0071',
  linkedin: 'https://www.linkedin.com/in/nihar-patel-183043231/',
  x: 'https://x.com/NiharR007997',
  resume: '/resume.pdf',
};
