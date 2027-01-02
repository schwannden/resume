import { Metadata } from "next"
import { resumeData, additionalGitHubContributions } from "@/data/resume"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, GitBranch } from "lucide-react"

export const metadata: Metadata = {
  alternates: { canonical: "/contributions/" },
  title: "Open Source Contributions - Schwannden Kuo",
  description:
    "Comprehensive open source contributions and community projects by Schwannden Kuo. GitHub projects, tools, and community initiatives spanning cloud native, DevOps, and data science ecosystems.",
  keywords: [
    "Open Source",
    "GitHub",
    "Contributions",
    "Community",
    "Cloud Native",
    "DevOps",
    "Python",
    "Kubernetes",
    "Docker",
    "FastAPI",
    "Bioinformatics",
    "IoT",
  ],
}

export default function ContributionsPage() {
  // Group contributions by type
  const groupedContributions = resumeData.contributions.reduce(
    (acc, contribution) => {
      if (!acc[contribution.type]) {
        acc[contribution.type] = []
      }
      acc[contribution.type].push(contribution)
      return acc
    },
    {} as Record<string, typeof resumeData.contributions>
  )

  const typeOrder = ["tool", "community"]
  const typeLabels = {
    tool: "Research & Development Tools",
    community: "Community Projects",
    github: "Open Source Libraries",
  }

  const getTypeVariant = (type: string) => {
    switch (type) {
      case "tool":
        return "info"
      case "community":
        return "success"
      case "github":
        return "secondary"
      default:
        return "secondary"
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-background focus:outline-none"
    >
      <div className="container mx-auto px-4 py-8">
        {/* Header with Professional Summary */}
        <section id="overview" className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Open Source Community
          </h1>
          <h2 className="text-xl text-muted-foreground mb-6">
            Community Projects & Development Tools
          </h2>
        </section>

        {/* Open Source Contributions by Category */}
        <section id="projects" className="mb-12">
          <div className="max-w-4xl mx-auto bg-card rounded-lg shadow-sm p-6">
            <h3 className="text-2xl font-semibold text-card-foreground mb-8">
              Open Source Projects & Contributions
            </h3>

            <div className="space-y-10">
              {typeOrder.map((type) => {
                if (!groupedContributions[type]) return null
                const contributions = groupedContributions[type]

                return (
                  <div key={type}>
                    <div className="flex items-center gap-3 mb-6">
                      <h4 className="text-xl font-medium text-card-foreground">
                        {typeLabels[type as keyof typeof typeLabels] || type}
                      </h4>
                      <Badge variant={getTypeVariant(type)} className="text-xs">
                        {contributions.length}{" "}
                        {contributions.length === 1 ? "project" : "projects"}
                      </Badge>
                    </div>

                    <div className="space-y-6">
                      {contributions.map((contribution, index) => {
                        const borderColors = [
                          "border-blue-500",
                          "border-green-500",
                          "border-purple-500",
                          "border-orange-500",
                          "border-red-500",
                          "border-indigo-500",
                        ]

                        return (
                          <div
                            key={index}
                            className={`border-l-4 ${borderColors[index % borderColors.length]} pl-6`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                              <h5 className="text-lg font-medium text-card-foreground flex-1">
                                {contribution.name}
                              </h5>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={getTypeVariant(contribution.type)}
                                >
                                  {contribution.type}
                                </Badge>
                                <a
                                  href={contribution.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open ${contribution.name}`}
                                  className="inline-flex size-6 flex-shrink-0 items-center justify-center text-primary hover:opacity-80"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </div>
                            </div>

                            {contribution.description && (
                              <p className="text-muted-foreground mb-3">
                                {contribution.description}
                              </p>
                            )}

                            {contribution.features &&
                              contribution.features.length > 0 && (
                                <div className="space-y-1">
                                  <h6 className="text-sm font-medium text-card-foreground mb-2">
                                    Key Features & Impact:
                                  </h6>
                                  {contribution.features.map(
                                    (feature, featureIndex) => (
                                      <div
                                        key={featureIndex}
                                        className="flex items-start gap-2 text-muted-foreground text-sm"
                                      >
                                        <GitBranch className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                        <span>{feature}</span>
                                      </div>
                                    )
                                  )}
                                </div>
                              )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Additional GitHub Contributions */}
        <section id="github-contributions" className="mb-12">
          <div className="max-w-4xl mx-auto bg-card rounded-lg shadow-sm p-6">
            <h3 className="text-2xl font-semibold text-card-foreground mb-4">
              Additional GitHub Contributions
            </h3>
            <p className="text-muted-foreground mb-6">
              Beyond major projects, I actively contribute to various open
              source libraries and tools across the Python, cloud-native, and
              DevOps ecosystems. My contributions help improve developer
              experience, fix critical bugs, and add essential features.
            </p>
            <div className="flex flex-wrap gap-3 mb-4">
              {additionalGitHubContributions.map((contribution, index) => (
                <a
                  key={index}
                  href={contribution.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-6 items-center hover:scale-105 transition-transform"
                >
                  <Badge
                    variant="outline"
                    className="text-sm cursor-pointer hover:bg-accent"
                  >
                    {contribution.displayName}
                  </Badge>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section id="contact" className="text-center">
          <div className="max-w-2xl mx-auto bg-card rounded-lg shadow-sm p-6">
            <h3 className="text-2xl font-semibold text-card-foreground mb-4">
              Let&apos;s Collaborate
            </h3>
            <p className="text-muted-foreground mb-6">
              Interested in collaborating on open source projects or discussing
              technical solutions? I&apos;m always excited to work with fellow
              developers and contribute to meaningful projects.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
              <a
                href={`mailto:${resumeData.email}`}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/95 transition-colors"
              >
                Get In Touch
              </a>
              <a
                href="https://github.com/schwannden"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 border border-input text-muted-foreground rounded-lg hover:bg-accent transition-colors"
              >
                GitHub Profile
              </a>
              <a
                href="https://www.linkedin.com/in/schwannden/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 border border-input text-muted-foreground rounded-lg hover:bg-accent transition-colors"
              >
                LinkedIn Profile
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
