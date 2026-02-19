# NextWave

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Convex](https://img.shields.io/badge/Convex-Backend-orange)
![Clerk](https://img.shields.io/badge/Clerk-Auth-purple)

**NextWave** is a modern, brutalist-inspired blogging platform designed for writers who value aesthetics and performance. Built with a focus on minimalism and editorial design, it features a markdown-first writing experience, real-time updates, and a unique monochrome visual identity.

## ✨ Key Features

-   **Brutalist Editorial Design**: A distinctive, high-contrast monochrome aesthetic with custom typography and micro-interactions.
-   **Markdown-First Blogging**: Write and publish content using a powerful markdown editor with live preview.
-   **Real-time Features**: Leveraging **Convex** for real-time data syncing, including vote counts and view tracking.
-   **Exploration & Discovery**:
    -   **Search**: Full-text search for blog posts.
    -   **Filtering**: Filter content by tags.
    -   **Trending Algorithm**: Sort by "Latest" or "Trending" based on upvotes.
-   **Engagement**:
    -   **Upvote/Downvote System**: Community-driven content curation.
    -   **View Tracking**: Accurate view counts for blogs and profiles.
-   **Authentication**: Secure user authentication via **Clerk** (supporting Email, Google, GitHub, etc.).
-   **Responsive**: Fully optimized for all device sizes.

## 🛠️ Technology Stack

-   **Frontend**: [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
-   **Backend & Database**: [Convex](https://www.convex.dev/) (Real-time BaaS)
-   **Authentication**: [Clerk](https://clerk.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Forms**: `react-hook-form` + `zod`

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

-   Node.js 18+
-   npm, pnpm, or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/nextwave.git
cd nextwave
```

### 2. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory and add the following keys:

```env
# Deployment used by `npx convex dev`
CONVEX_DEPLOYMENT=dev:your-deployment-name

# Team & Project keys for Convex
NEXT_PUBLIC_CONVEX_URL=https://your-convex-url.convex.cloud

# Clerk Authentication Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

> **Note:** You can get these keys by setting up projects on [Convex](https://dashboard.convex.dev/) and [Clerk](https://dashboard.clerk.com/).

### 4. Run the Development Server

You need to run both the Next.js frontend and the Convex backend function sync.

```bash
# In one terminal window (Frontend)
npm run dev

# In a separate terminal window (Backend)
npx convex dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Project Structure

```
├── app/                  # Next.js App Router pages and layouts
├── components/           # Reusable UI components
│   ├── explore/          # Exploration page components (Cards, Search, Filters)
│   ├── profile/          # User profile components
│   ├── timeline/         # Feed/Timeline components
│   └── ui/               # Generic UI elements (Buttons, Inputs, etc.)
├── convex/               # Convex backend functions (schema, mutations, queries)
├── lib/                  # Utility functions and hooks to maintain strict clean code
└── public/               # Static assets
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.
