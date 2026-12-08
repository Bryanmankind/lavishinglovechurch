# Lavishing Love Church

Official web application for **Lavishing Love Church** (Etche, Rivers State, Nigeria)—built to help visitors plan their visit, view weekly worship schedules and upcoming church programs, read written teachings on the message blog, give online, and manage content through a built-in Admin Publishing Studio.

## Features

- **Home Page (`#top`)**
  - Hero showcase with church overview, **Plan Your Visit**, and **Read Latest Message** actions
  - **Who We Are**: Ministry introduction and Lead Pastor profile (Pastor Segun Makinde)
  - **Weekly Services**: Interactive cards for **Main Worship** (Sundays, 8:00 AM), **Rhema Hour** (Tuesdays, 5:00 PM), and **Showers Of Mercy** (Saturdays, 7:00 AM)
  - **Upcoming Programs**: Featured flyer spotlight and grid for special services and events (automatically hidden when no upcoming programs are active)
  - **Latest Messages**: Preview of the latest written sermon extract linking directly to the full blog reader
  - **Give & Volunteer**: Direct giving pathways and an interactive **Serve as a Volunteer** request modal
- **Message Blog (`#blog`)**
  - Editorial reader for church messages with search and series filtering, scripture callouts, declarations, and one-click text copying
- **Plan Your Visit (`#visit`)**
  - First-time guest registration form supporting weekly gatherings and featured upcoming programs, plus sanctuary directions, gathering times, and hospitality contact info
- **Give (`#give`)**
  - Fund selection (Tithe, Offering, Building Fund, Missions), preset/custom NGN amounts, direct Monipoint bank transfer details with copy buttons, and e-message confirmation info
- **Admin Publishing Studio (`#admin`)**
  - Accessible from the **Admin** link in the site footer or by visiting `/#admin`
  - **Message Blog Tab**: Compose written messages or import `.txt` / `.md` files with live preview, publish to the public blog, or delete custom posts
  - **Upcoming Programs Tab**: Add events with flyer image upload (automatically resized for browser storage) or quick-select flyers, live preview, and remove any program once it has ended

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Typography**: `Cormorant Garamond` (display serif) & `Plus Jakarta Sans` (body sans)
- **Icons**: `lucide-react`

## Project Structure

```text
├── public/
│   └── assets/aistudio/         # Static church logo and media assets
├── src/
│   ├── assets/images/           # Bundled hero, portrait, and program flyer images
│   ├── components/
│   │   ├── AdminPage.tsx        # Admin studio for Message Blog & Upcoming Programs
│   │   ├── BlogPage.tsx         # Public written message reader
│   │   ├── GivePage.tsx         # Online giving & bank transfer details
│   │   ├── ProgramFlyerVisual.tsx # Flyer display with typographic fallback
│   │   ├── SocialLinks.tsx      # Facebook, Instagram, Telegram, and WhatsApp links
│   │   └── VisitPage.tsx        # Plan Your Visit form & church guide
│   ├── data/
│   │   ├── blogMessages.ts      # Seeded message & localStorage persistence
│   │   └── upcomingPrograms.ts  # Seeded programs & localStorage persistence
│   ├── App.tsx                  # Main layout, navigation, and homepage sections
│   ├── index.css                # Tailwind theme tokens & base styles
│   └── main.tsx                 # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or Bun)

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server (runs on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove `dist/` build output |

## Managing Content via Admin (`#admin`)

1. Scroll to the footer on any page and click **Admin** under **Explore** (or navigate directly to `/#admin`).
2. Use the **Message Blog** tab to paste sermon text or import a `.txt`/`.md` file and publish it to the blog.
3. Use the **Upcoming Programs** tab to upload a flyer image, set the date/time/venue, and publish it to the homepage. Click the trash icon beside any program to remove it once the event is over.

> **Note**: Posts and program updates published through `#admin` are persisted in the browser's `localStorage` (`llc_message_blog_posts_v2`, `llc_upcoming_programs_v1`, `llc_removed_default_programs_v1`).

## Church Contact Information

- **Address**: 33 Cypo Avenue Off Seaside Road, Etche, Rivers State, Nigeria
- **Phone / WhatsApp**: `+234 812 006 4277`
- **Email**: `lavishinglovechurch@gmail.com`
- **Bank Transfer**: `Lavishing Love Church` · `3000192112` (`Monipoint`)
