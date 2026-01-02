const axios = require("axios");
const ExcelJS = require("exceljs");
const scrapeEmailsFromWebsite = require("./emailScraper");

const SERP_API_KEY = process.env.SERP_API_KEY;

async function fetchLeads(city, profession) {
  const leads = [];

  const response = await axios.get("https://serpapi.com/search.json", {
    params: {
      engine: "google_maps",
      q: `${profession} in ${city}`,
      api_key: SERP_API_KEY,
      type: "search"
    }
  });

  const results = response.data.local_results || [];

  for (const place of results) {
    let emails = [];

    if (place.website) {
      emails = await scrapeEmailsFromWebsite(place.website);
    }

    leads.push({
      name: place.title || "",
      email: emails.join(", "),
      phone: place.phone || "",
      website: place.website || "",
      address: place.address || ""
    });
  }

  // 🔥 UNIQUE FILE NAME PER REQUEST
  const fileName = `leads_${profession}_${city}_${Date.now()}.xlsx`
    .replace(/\s+/g, "_");

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Leads");

  sheet.columns = [
    { header: "Name", key: "name", width: 30 },
    { header: "Email", key: "email", width: 35 },
    { header: "Phone", key: "phone", width: 20 },
    { header: "Website", key: "website", width: 30 },
    { header: "Address", key: "address", width: 45 }
  ];

  leads.forEach(lead => sheet.addRow(lead));

  await workbook.xlsx.writeFile(fileName);

  return fileName; // 🔥 RETURN NEW FILE
}

module.exports = fetchLeads;
