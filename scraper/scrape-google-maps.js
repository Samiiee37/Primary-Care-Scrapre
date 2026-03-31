import { chromium } from 'playwright';

function parseAddress(fullAddress) {
  // Example: "1701 E Cesar Ave, Los Angeles, CA 90033, United States"
  const parts = fullAddress.split(',').map(p => p.trim());
  let city = '', zip = '';

  const stateZipIndex = parts.findIndex(p => /^[A-Z]{2}\s+\d{5}$/.test(p));
  if (stateZipIndex > 0) city = parts[stateZipIndex - 1];

  for (const part of parts) {
    const stateZip = part.match(/^([A-Z]{2})\s+(\d{5})$/);
    if (stateZip) zip = stateZip[2];
  }

  return { city, zip };
}

export async function scrapeGoogleMaps({ state, city, country = 'USA' }) {

  const location = city ? `${city}, ${state}, ${country}` : `${state}, ${country}`;
  const query    = `primary care centres in ${location}`;

  console.log(`🔍 Starting scrape for: "${query}"`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();

  try {
    const url = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // Handle cookie consent popup if it appears
    try {
      const rejectBtn = page.locator('button:has-text("Reject all")');
      if (await rejectBtn.isVisible({ timeout: 3000 })) {
        await rejectBtn.click();
        await page.waitForTimeout(1000);
      }
    } catch {}

    // Wait for the results feed
    await page.waitForSelector('div[role="feed"]', { timeout: 20000 });
    console.log('📜 Scrolling to load more results...');

    // Scroll the feed to load more results
    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => {
        const feed = document.querySelector('div[role="feed"]');
        if (feed) feed.scrollTop += 1500;
      });
      await page.waitForTimeout(2000);
    }

    console.log('📦 Extracting listings...');

    // Extract listing cards using stable href-based selector
    const listings = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href*="/maps/place/"]'));
      const seen    = new Set();
      const results = [];

      for (const a of anchors) {
        const href = a.href;
        if (seen.has(href)) continue;
        seen.add(href);

        const card    = a.closest('[jsaction]') || a;
        const name    = a.getAttribute('aria-label')
                     || card.querySelector('[class*="fontHeadline"]')?.innerText?.trim()
                     || a.innerText?.trim()
                     || '';

        const spans   = Array.from(card.querySelectorAll('span'))
                          .map(s => s.innerText?.trim())
                          .filter(Boolean);
        const rating  = spans.find(s => /^\d\.\d$/.test(s)) || '';
        const reviews = spans.find(s => /^\([\d,]+\)$/.test(s)) || '';
        const address = spans.find(s =>
          s.includes(',') && s.length > 10 && !/primary care/i.test(s)
        ) || '';

        if (name && href.includes('/maps/place/')) {
          results.push({ name, rating, reviews, address, link: href });
        }
      }

      return results.slice(0, 40);
    });

    console.log(`✅ Found ${listings.length} listings. Getting details...`);

    // Visit each listing page to get full details
    const results = [];

    for (const listing of listings) {
      try {
        await page.goto(listing.link, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(1500);

        const details = await page.evaluate(() => {

          // ── Phone ──────────────────────────────────────
          const phoneEls = Array.from(document.querySelectorAll(
            '[data-item-id*="phone"] .Io6YTe, [data-item-id*="phone"] [class*="fontBody"]'
          ));
          const phone = phoneEls
            .map(el => el.innerText?.trim())
            .find(t => /^[\+\d\(\)\s\-]{7,}$/.test(t)) || '';

          // ── Website ────────────────────────────────────
          const webLink = document.querySelector(
            'a[data-item-id*="authority"], a[aria-label*="website"], a[data-tooltip="Open website"]'
          );
          const website = webLink?.href || '';

          // ── Address ────────────────────────────────────
          const addrEl = document.querySelector(
            '[data-item-id*="address"] .Io6YTe, button[data-tooltip="Copy address"] ~ div .Io6YTe'
          );
          const address = addrEl?.innerText?.trim() || '';

          // ── Rating ─────────────────────────────────────
          const ratingEl = document.querySelector(
            '[aria-label*="stars"], .F7nice span[aria-hidden="true"]'
          );
          const rating = ratingEl?.innerText?.trim()
                      || ratingEl?.getAttribute('aria-label')?.match(/[\d.]+/)?.[0]
                      || '';

          // ── Reviews ────────────────────────────────────
          const reviewEl = document.querySelector(
            '[aria-label*="reviews"] span, .F7nice span:last-child'
          );
          const reviews = reviewEl?.innerText?.trim()?.replace(/[()]/g, '') || '';

          return { phone, website, address, rating, reviews };
        });

        const { city: parsedCity, zip } = parseAddress(details.address || listing.address || '');

        results.push({
          name:    listing.name,
          rating:  details.rating   || listing.rating,
          reviews: details.reviews  || listing.reviews,
          address: details.address  || listing.address,
          city:    parsedCity,
          zip,
          phone:   details.phone,
          website: details.website,
          mapsUrl: listing.link,
          source:  'google_maps',
        });

        console.log(`  ✔ ${listing.name}`);
        await page.waitForTimeout(2000);

      } catch (err) {
        console.log(`  ✘ Failed: ${listing.name} — ${err.message}`);
        results.push({ ...listing, source: 'google_maps' });
      }
    }

    await browser.close();
    console.log(`🎉 Scrape complete. Total: ${results.length}`);
    return results;

  } catch (err) {
    await browser.close();
    console.error('❌ Full error:', err);
    throw new Error(`Scraper failed: ${err.message}`);
  }
}