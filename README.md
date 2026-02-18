# ICHTAKA APP 📱

The frontend for the Ichtaka anonymous sharing platform, built with modern web technologies for a smooth, secure, and real-time user experience.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: Vanilla CSS with Tailwind utility support
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Data Fetching**: [TanStack Query v5](https://tanstack.com/query/latest)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Components**: Radix UI primitives via Shadcn/UI

## Key Features

- **🔐 Non-Custodial Auth**: Derives cryptographic keys from a 12-word mnemonic phrase. Credentials never leave the device.
- **🔄 Auto-Token Rotation**: Seamlessly refreshes access tokens using a long-lived refresh token via Axios interceptors.
- **💬 Recursive Comments**: Supports infinitely nested replies through a recursive component architecture.
- **⚡ Real-time Feedback**: Instant updates for votes and comments via WebSocket integration.
- **📱 Responsive Design**: Fully optimized for mobile and desktop viewing.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
