const axios = require("axios");
const cheerio = require("cheerio");

// ==========================
// EMAIL REGEX
// ==========================
const EMAIL_REGEX =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// ==========================
// SCRAPE EMAILS FROM WEBSITE
// ==========================
async function scrapeEmailsFromWebsite(url) {
  try {
    const response = await axios.get(url, {
      timeout: 8000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; LeadScraper/1.0; +https://example.com)"
      }
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const emails = new Set();

    // 1️⃣ Scan visible text
    const bodyText = $("body").text();
    const matches = bodyText.match(EMAIL_REGEX);
    if (matches) matches.forEach(e => emails.add(e));

    // 2️⃣ Scan mailto links
    $("a[href^='mailto:']").each((_, el) => {
      const mail = $(el).attr("href").replace("mailto:", "");
      emails.add(mail);
    });

    return Array.from(emails);

  } catch (error) {
    return [];
  }
}

module.exports = scrapeEmailsFromWebsite;
