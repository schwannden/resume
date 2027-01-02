"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MobileNav } from "./mobile-nav"
import { AccessibilityConfig } from "@/components/ui/accessibility-config"
import { GithubIcon } from "@/components/ui/github-icon"
import { siteConfig } from "../../../resume.config"

const navigationLinks = [
  {
    href: "/",
    label: "Resume",
  },
  {
    href: "/speaking",
    label: "Speaking",
  },
  {
    href: "/contributions",
    label: "Community",
  },
]

export function Header() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex min-h-14 items-center justify-between px-4 py-1">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold text-xl">{siteConfig.name}</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex min-h-6 items-center transition-colors hover:text-foreground/80",
                pathname === link.href
                  ? "text-foreground"
                  : "text-foreground/60"
              )}
            >
              {link.label}
            </Link>
          ))}
          <AccessibilityConfig />
          <a
            href={siteConfig.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="inline-flex size-6 items-center justify-center text-foreground/60 hover:text-foreground transition-colors"
          >
            <GithubIcon className="h-5 w-5" />
          </a>
        </nav>

        {/* Mobile Navigation */}
        <div className="flex items-center space-x-2 md:hidden">
          <AccessibilityConfig />
          <a
            href={siteConfig.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="inline-flex size-6 items-center justify-center text-foreground/60 hover:text-foreground transition-colors"
          >
            <GithubIcon className="h-5 w-5" />
          </a>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
