import Link from "next/link"
import { siteConfig } from "../../resume.config"

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-background flex items-center justify-center focus:outline-none"
    >
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-muted-foreground mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Page Not Found
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Sorry, the page you are looking for doesn&apos;t exist or has been
            moved.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/95 transition-colors"
          >
            Back to Resume
          </Link>

          <div className="flex justify-center space-x-4 text-sm text-muted-foreground">
            <Link
              href={`mailto:${siteConfig.social.email}`}
              className="inline-flex min-h-6 items-center hover:text-foreground transition-colors"
            >
              Contact Me
            </Link>
            <span>•</span>
            <Link
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center hover:text-foreground transition-colors"
            >
              LinkedIn
            </Link>
            <span>•</span>
            <Link
              href={siteConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center hover:text-foreground transition-colors"
            >
              GitHub
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
