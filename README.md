# ProxiTrade

**A proximity-driven second-hand marketplace for Kenya.** ProxiTrade connects buyers and sellers in the same neighbourhood so deals happen close to home: find what is nearby, negotiate in real time, and meet in person.

> **Status:** Actively in development.

## Screenshots

Shown in light mode. ProxiTrade also has a dark theme.

<table>
  <tr>
    <td align="center" width="33%"><b>Home</b><br><img alt="Home" src="screenshots/home.png"></td>
    <td align="center" width="33%"><b>Marketplace</b><br><img alt="Marketplace" src="screenshots/marketplace.png"></td>
    <td align="center" width="33%"><b>Item and chat</b><br><img alt="Item and chat" src="screenshots/chat.png"></td>
  </tr>
  <tr>
    <td align="center" width="33%"><b>Supplier profile</b><br><img alt="Supplier profile" src="screenshots/supplier.png"></td>
    <td align="center" width="33%"><b>My Workspace</b><br><img alt="My Workspace" src="screenshots/workspace.png"></td>
    <td align="center" width="33%"><b>Create listing</b><br><img alt="Create listing" src="screenshots/upload.png"></td>
  </tr>
</table>

## Features

**Buying**
- **Nearby first:** browse by neighbourhood or use your location to sort by distance.
- **Powerful filters:** search, price range, distance, item age, condition (New, Like New, Good, Fair) and category.
- **Real-time negotiation:** chat with the seller on each item, with quick actions such as "Offer 10% less" and "Suggest meetup".
- **Price-drop alerts:** watch an item and get notified when its price falls.
- **Cart:** save items you plan to buy.

**Selling**
- **Easy listings:** upload photos, set a price and condition, and publish in minutes.
- **My Workspace:** manage your listings, mark items as sold, read your messages and review your cart in one place.
- **Supplier tiers:** Casual (free) and Pro accounts. Pro suppliers get a Verified badge, higher listing limits and a place in Featured Suppliers.
- **Supplier profiles and directory:** public profiles with reviews, stats and active listings.

**Platform**
- **Authentication:** email and password with JWT, plus Google sign-in.
- **Light and dark themes** that switch instantly.
- **Responsive design** for phones, tablets and desktops.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, lucide-react |
| Backend | Node.js, Express, Sequelize, Socket.io |
| Database | PostgreSQL |
| Auth | JWT, Google OAuth |
| Images | Cloudinary |

## Project structure

```text
ProxiTrade/
├── backend/       # Express API, Sequelize models, Socket.io server
├── frontend/      # React + Vite client application
├── screenshots/   # App UI previews
└── .gitignore
```

## Getting started

### Prerequisites
- Node.js 18 or newer
- PostgreSQL 14 or newer
- A Cloudinary account (image uploads) and a Google OAuth client (optional, for Google sign-in)

### 1. Clone

```bash
git clone https://github.com/nicholaskiprotich44-spec/ProxiTrade.git
cd ProxiTrade
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` (never commit this file) and adjust the names to match your configuration:

```env
PORT=5000
DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/proxitrade
JWT_SECRET=change-this-to-a-long-random-string
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
GOOGLE_CLIENT_ID=your-google-client-id
```

Create the database, then start the server:

```bash
createdb proxitrade
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Security notes

- Keep secrets such as API keys, database passwords and `JWT_SECRET` in `.env` files, and make sure `.env` is listed in `.gitignore`.
- Do not put private keys in the frontend. Only public identifiers (for example the Google client ID) belong in client code.

## Roadmap

- [ ] Priority placement for Pro suppliers in search results
- [ ] Seller Insights dashboard (views, chats, saves, sales) for Pro
- [ ] M-Pesa payment for Pro upgrades
- [ ] Reviews after a completed sale
- [ ] Report listing and report user
- [ ] Swahili language option
- [ ] Installable web app (PWA)

## Contributing

This project is under active development. Issues and suggestions are welcome: open an issue to start a conversation before sending a pull request.

## Author

**Nicholas Kiprotich**, full-stack developer based in Kenya.

## License

Add a license of your choice (for example MIT) in a `LICENSE` file, and mention it here.