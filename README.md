# TCG Price Tracker – Frontend

Live Site: [d27sz834teobgn.cloudfront.net](https://d27sz834teobgn.cloudfront.net)

This is the frontend of the TCG Price Tracker web app. It displays daily-updated trading card prices from multiple TCGs and charts the price history of individual cards. Data comes from a custom AWS backend that saves card prices every day.

---

## Features

- View historical price trends for individual cards
- Select time ranges: Two Weeks, Three Months, One Year, or All Time
- Switch between versions of a card, such as Normal and Foil
- Browse all cards within a TCG set
- Search by name or number, and sort by price, 7-day change, or card number
- Save cards to a watchlist, stored in the browser
- Supports Pokemon and Riftbound
- Interactive charts rendered with Recharts

---

## Performance & Optimization

- **React Query** caches API results for 30 minutes, so moving between pages does not re-fetch data.
- **AWS CloudFront** serves the site and caches API responses for up to one hour.
- **Recharts** is loaded only when a card page is opened.
- **Card images** are loaded only as they scroll into view.

---

## Tech Stack

- **React** (Vite)
- **TypeScript**
- **React Router** – Routing between pages
- **Recharts** – Charting library for price visualization
- **React Query** – Fetches and caches API responses
- **AWS S3 + CloudFront** – Hosts the site and routes `/api` to the backend
- **CSS** – One file per component
- **fetch API** – Used for calling AWS API Gateway endpoints
- **Vitest, React Testing Library, MSW** – Tests against a mock API
- **GitHub Actions** – Runs lint, type check, tests, and build, then deploys `main` to AWS

---

## Screenshots

### Set Page – View all cards in a set

![Set Page](./docs/set-page.jpg)

### Card Page – Price history of a single card

![Card Page](./docs/card-page.jpg)

---

## Backend

This frontend relies on a separate backend that collects and serves TCG card pricing data.  
You can find the backend source code and architecture documentation here:  
[tcg-tracker-be](https://github.com/riic10/tcg-tracker-be)

---

## Author

**Eric Ko**  
GitHub: [@riic10](https://github.com/riic10)
