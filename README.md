# Modern Resume Website Template

A sleek, modern resume website built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Perfect for creating a professional online presence with comprehensive resume data, speaking engagements, publications, and portfolio showcasing.

The site exports to `out/`. The main workflow publishes static assets to a Cloudflare Worker. See [architecture](docs/architecture.md), [development](docs/development.md), [testing](docs/testing.md) and [publishing and recovery](docs/publishing.md).

## 🔗 Deep Wiki

- [AI Powered Deep Wiki — Resume](https://deepwiki.com/schwannden/resume)

## ✨ Features

- **📱 Fully Responsive**: Optimized for desktop, tablet, and mobile devices
- **⚡ Lightning Fast**: Built with Next.js 16 and Turbopack for optimal performance
- **🎨 Modern Design**: Clean, professional design optimized for readability and ATS compatibility
- **📊 Data-Driven**: Centralized content management with TypeScript interfaces
- **🔍 SEO Optimized**: Comprehensive meta tags, Open Graph, Twitter Cards, and JSON-LD structured data
- **🚀 Easy Deployment**: Local Worker preview of the static export
- **♿ Accessible**: Built with accessibility best practices
- **📄 Markdown**: The full résumé is available at `/resume.md`

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS 4, shadcn/ui components
- **Build Tool**: Turbopack (Next.js 16 fast refresh)
- **Deployment**: Static assets on Cloudflare Workers
- **Code Quality**: ESLint, Prettier, Husky + lint-staged

## 🚀 Quick Start

### 1. Clone or Fork the Repository

```bash
git clone https://github.com/schwannden/resume.git
cd resume
```

**OR** click the "Use this template" button on GitHub to create your own copy.

### 2. Install Dependencies

```bash
# Node.js 24.18.0 and npm 11.16.0
npm ci
npx playwright install chromium
```

### 3. Configure Your Site (Important!)

Edit `resume.config.ts` in the root directory with your information:

```typescript
export const siteConfig = {
  name: "Your Name",
  title: "Your Professional Title",
  tagline: "Your tagline",
  location: "Your Location",
  description: "Your professional bio...",

  url: "https://yourdomain.com", // Your deployment URL

  social: {
    email: "you@example.com",
    linkedin: "https://linkedin.com/in/yourprofile",
    github: "https://github.com/yourusername",
    blog: "https://yourblog.com",
  },

  seo: {
    keywords: ["Your", "Keywords", "Here"],
    // ... see resume.config.ts for all options
  },

  // ... see resume.config.ts for complete configuration options
}
```

**Why this file first?** This single file controls all site metadata, SEO, analytics, and deployment settings.

### 4. Add Your Resume Content

Edit `src/data/resume.ts` with your professional information:

```typescript
export const resumeData: ResumeData = {
  name: "Your Name", // Should match config
  email: "you@example.com", // Should match config
  linkedin: "https://linkedin.com/in/yourprofile", // Should match config
  title: "Your Professional Title",
  summary: "Your professional summary...",
  experience: [
    // Your work experience
  ],
  skills: [
    // Your technical skills
  ],
  // ... rest of your resume data
}
```

### 5. Set Up Environment Variables (Optional)

For analytics and other services, create `.env.local`:

```bash
cp .env.example .env.local
```

Production loads analytics only after a visitor accepts the consent notice. The gate respects Global Privacy Control and Do Not Track, stores the choice in the browser, and provides an Analytics settings control to change it. For validation, also set the same public value in the shell so Playwright can check the built scripts. Skip this step for a build without analytics.

```bash
export NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX  # Your Google Analytics ID
```

### 6. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your resume website.

### 7. Build for Production

```bash
npm run validate
npm run preview
```

Open [the local Worker](http://127.0.0.1:8787). Validation includes one production build.

## ✅ Customization Checklist

Before deploying your resume site, make sure you've updated:

### Must Update

- [ ] `resume.config.ts` - Your name, title, location, tagline
- [ ] `resume.config.ts` - URLs: site URL (your deployment URL)
- [ ] `resume.config.ts` - Social media links (LinkedIn, GitHub, email, blog)
- [ ] `resume.config.ts` - SEO keywords for your field
- [ ] `src/data/resume.ts` - All resume content (experience, skills, education, etc.)
- [ ] `public/preview.png` - Your social sharing image (1200x630px recommended)

### Should Update

- [ ] `resume.config.ts` - Description and short description for SEO
- [ ] `resume.config.ts` - Structured data (current organization, expertise areas)
- [ ] `.env.local` - Google Analytics ID (if you want analytics)
- [ ] `public/favicon.png` - Your favicon (optional)

### Optional Customization

- [ ] `resume.config.ts` - Enable/disable features (dark mode, speaking page, etc.)
- [ ] `tailwind.config.ts` - Brand colors and typography
- [ ] `src/components/` - Customize component styles

## 📝 Configuration Guide

### Site Configuration (`resume.config.ts`)

**Primary Configuration File** - This is the FIRST file you should customize.

Contains:

- **Personal Information**: Name, title, location, tagline
- **Site Branding**: Description, short description for SEO
- **URLs**: Website, social media links (LinkedIn, GitHub, blog, etc.)
- **SEO Settings**: Keywords, Open Graph images, Twitter cards
- **Analytics**: Google Analytics configuration
- **Features**: Enable/disable dark mode, speaking page, etc.
- **Deployment**: Keep the base path and asset prefix empty at the domain root
- **Structured Data**: Current organization, expertise areas, featured works

All metadata, structured data, and social links are generated from this single file.

### Resume Content (`src/data/resume.ts`)

**Content File** - Update this with your professional information after configuring the site.

Contains:

- **Basic Info**: Name, email, LinkedIn (should match config)
- **Experience**: Work history with detailed responsibilities
- **Skills**: Technical skills organized by categories with badge variants
- **Projects**: Featured projects with technologies and links
- **Publications**: Papers, articles, blog posts, certifications
- **Speaking**: Talks, workshops, conferences with materials
- **Education**: Academic background and activities
- **Volunteer**: Community involvement and contributions
- **Open Source**: GitHub and community contributions

### Environment Variables (`.env.local`)

Public settings are embedded in the export. Keep credentials out of these variables.

```bash
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX  # Google Analytics (optional)
```

When `NEXT_PUBLIC_GA_ID` is set in a production build, the site shows an opt-in notice before loading Google Analytics. Visitors can reopen the notice from the Analytics settings control.

See `.env.example` for all available variables.

### Styling Customization

The project uses Tailwind CSS 4 with custom design tokens:

- **Colors**: Modify theme colors in `tailwind.config.ts`
- **Typography**: Update font families and sizes
- **CSS Variables**: Edit `src/app/globals.css` for theme colors
- **Components**: Customize UI components in `src/components/ui/`

### Adding New Resume Sections

1. Add new interface to `src/data/resume.ts`
2. Create data array for the new section
3. Build a new component in `src/components/sections/`
4. Import and render in `src/app/page.tsx`

## Publishing

The Worker serves `out/` at [resume.schwannden.com](https://resume.schwannden.com/). The owner controls domain binding and recovery. Follow the [publishing guide](docs/publishing.md) for the main workflow, production checks and recovery.

### Other hosts for template users

For an independent fork, import the repository into Vercel or Netlify and configure any public build inputs there. On Netlify use `npm run build` and publish `out`. For a manual static host, run the same build and upload the contents of `out/` with directory indexes and a custom 404 page enabled.

## 🔧 Troubleshooting

### Build Fails with "Missing required config"

Make sure all required fields in `resume.config.ts` are filled:

- `name`, `title`, `url`, `social.email`

Check browser console for the specific missing field.

### Analytics Not Tracking

1. Accept analytics in the notice or reopen Analytics settings
2. Verify `.env.local` has `NEXT_PUBLIC_GA_ID` set
3. Check you're in production mode (`npm run build && npm run preview`)
4. Or set `enableInDev: true` in `resume.config.ts` for testing
5. Check browser console for errors

### Unexpected 404

Check that `npm run build` exited successfully and the requested file exists under `out/`. Compare the URL in `npm run preview` with the [route list](docs/architecture.md). If only the public site fails, consult the [recovery guide](docs/publishing.md).

### Dark Mode Not Working

Check `resume.config.ts`:

```typescript
features: {
  darkMode: true,  // Must be true
}
```

### Build Warnings About Config Values

Review the console output - it will show which fields need attention. Update `resume.config.ts` accordingly.

### TypeScript Errors

1. Run `npm run typecheck` to see all errors
2. Ensure all fields in `resume.config.ts` match the expected types
3. Check `src/data/resume.ts` interfaces are correctly typed

### Port Already in Use

If port 3000 is taken:

```bash
npm run dev -- -p 3001  # Use port 3001 instead
```

## Development commands

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run format
npm run format:check
npm run typecheck
npm test
npm run test:e2e
npm run validate
```

See [development](docs/development.md) for hooks and local setup and [testing](docs/testing.md) for browser prerequisites and screenshots.

## 📦 Project Structure

```text
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with SEO
│   ├── page.tsx           # Main resume page
│   └── speaking/          # Speaking portfolio
├── components/
│   ├── sections/          # Resume section components
│   └── ui/               # Reusable UI components
├── data/
│   └── resume.ts         # Your resume data
└── lib/
    └── utils.ts          # Utility functions
```

## 🎨 Customization Examples

### Adding a New Skill Category

```typescript
// In src/data/resume.ts
{
  category: "Databases",
  skills: ["PostgreSQL", "MongoDB", "Redis"],
  variant: "info",
}
```

### Adding a New Experience

```typescript
// In src/data/resume.ts
{
  title: "Senior Software Engineer",
  company: "Amazing Company",
  duration: "Jan 2024 - Present",
  responsibilities: [
    "Led development of scalable web applications",
    "Mentored junior developers",
  ],
}
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for detailed information on:

- Setting up the development environment
- Understanding the project architecture
- Following coding standards and conventions
- Submitting pull requests
- Reporting issues and feature requests

For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

The project retains its [Apache License 2.0](LICENSE). See the [content guidance](CONTENT-LICENSE.md) and [third-party notices](THIRD-PARTY-NOTICES.md) before reusing material.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Lucide React](https://lucide.dev/)

## 💬 Support

If you have questions or need help customizing this template:

1. Check the [AGENTS.md](AGENTS.md) file for development guidance
2. Review the [llms.txt](llms.txt) for project overview
3. Open an issue in this repository
4. Contact the maintainer

---

⭐ If this template helped you create an awesome resume website, please give it a star!
