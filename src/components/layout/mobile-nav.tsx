"use client"

import * as React from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet"
import { siteConfig } from "../../../resume.config"

const navigationLinks = [
  {
    href: "/",
    label: "Resume",
    description: "Professional experience and skills",
  },
  {
    href: "/speaking",
    label: "Speaking & Publications",
    description: "Talks, publications, and thought leadership",
  },
  {
    href: "/contributions",
    label: "Contributions",
    description: "Open source projects and community work",
  },
]

export function MobileNav() {
  const [open, setOpen] = React.useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 sm:w-96">
        <SheetHeader>
          <SheetTitle className="text-left">Navigation</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-4 mt-6">
          {navigationLinks.map((link) => (
            <SheetClose asChild key={link.href}>
              <Link
                href={link.href}
                className="flex flex-col gap-1 p-3 rounded-lg border border-border hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                onClick={() => setOpen(false)}
              >
                <span className="font-medium text-foreground">
                  {link.label}
                </span>
                <span className="text-sm text-muted-foreground">
                  {link.description}
                </span>
              </Link>
            </SheetClose>
          ))}
        </div>
        <div className="mt-8 pt-6 border-t">
          <div className="flex flex-col gap-2 text-center">
            <p className="text-sm text-muted-foreground">{siteConfig.name}</p>
            <p className="text-xs text-muted-foreground">{siteConfig.title}</p>
            <div className="flex justify-center gap-4 mt-2">
              <a
                href="mailto:schwannden@gmail.com"
                className="inline-flex min-h-6 items-center text-xs text-primary hover:underline"
              >
                Email
              </a>
              <a
                href="https://www.linkedin.com/in/schwannden/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center text-xs text-primary hover:underline"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/schwannden"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center text-xs text-primary hover:underline"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
