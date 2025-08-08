import express from 'express';

const router = express.Router();

// Generate XML sitemap
router.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? `https://${req.get('host')}`
    : `http://${req.get('host')}`;

  const staticPages = [
    { url: '', changefreq: 'daily', priority: '1.0' },
    { url: '/products', changefreq: 'daily', priority: '0.9' },
    { url: '/contact', changefreq: 'monthly', priority: '0.7' },
    { url: '/privacy-policy', changefreq: 'monthly', priority: '0.5' },
    { url: '/terms-of-service', changefreq: 'monthly', priority: '0.5' },
    { url: '/refund-policy', changefreq: 'monthly', priority: '0.5' },
    { url: '/shipping-policy', changefreq: 'monthly', priority: '0.5' }
  ];

  const currentDate = new Date().toISOString().split('T')[0];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPages.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  res.set('Content-Type', 'application/xml');
  res.send(sitemap);
});

export default router;