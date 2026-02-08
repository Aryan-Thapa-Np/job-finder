import puppeteer from "puppeteer";

const scrapper = async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  );

  let currentPage = 1;
  let allJobs = [];

  while (true) {
    const url = `https://www.jobsnepal.com/normal-job?page=${currentPage}`;
    console.log(`Scraping page ${currentPage}...`);

    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });

      // Wait for either job cards or error message
      await Promise.race([
        page.waitForSelector(".col-md-12.mb-3 .card", { timeout: 15000 }),
        page
          .waitForSelector(".no-jobs-message", { timeout: 15000 })
          .catch(() => null),
      ]);

      const pageData = await page.evaluate(() => {
        const jobCards = document.querySelectorAll(".col-md-12.mb-3 .card");

        if (!jobCards.length) return { jobs: null, hasNext: false };

        const jobs = Array.from(jobCards).map((job) => {
          const title =
            job.querySelector(".job-title a")?.innerText.trim() || "N/A";

          const link = job.querySelector(".job-title a")?.href || "N/A";

          const company =
            job
              .querySelector(".icon-briefcase3")
              ?.parentElement?.querySelector("p")
              ?.innerText.trim() || "N/A";

          // Fixed salary extraction
          let salary = "N/A";
          const salaryElement =
            job.querySelector(".icon-coin-dollar")?.parentElement;
          if (salaryElement) {
            const salaryText = salaryElement.innerText
              .replace(/\s+/g, " ")
              .trim();
            salary = salaryText.replace(/^Rs\.\s*/, "Rs. ");
          }

          const location =
            job
              .querySelector(".icon-location4")
              ?.parentElement?.innerText.trim() || "N/A";

          const category =
            job
              .querySelector(".icon-price-tags")
              ?.parentElement?.innerText.trim() || "N/A";

          return {
            title,
            company,
            salary,
            location,
            category,
            url: link,
          };
        });

        // Check if there's a "Next" button and if it's not disabled
        const nextButton = document.querySelector('a[rel="next"]');
        const hasNext =
          nextButton !== null && !nextButton.classList.contains("disabled");

        return { jobs, hasNext };
      });

      if (!pageData.jobs || pageData.jobs.length === 0) {
        console.log("No more jobs found, stopping...");
        break;
      }

      allJobs.push(...pageData.jobs);
      console.log(`Found ${pageData.jobs.length} jobs on page ${currentPage}`);

      // Check if there's a next page
      if (!pageData.hasNext) {
        console.log("No more pages available");
        break;
      }

      currentPage++;

      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Error on page ${currentPage}:`, error.message);
      break;
    }
  }

  await browser.close();
  console.log(`Scraping finished! Total jobs found: ${allJobs.length}`);
  return allJobs;
};

export default scrapper;
