/**
 * Portfolio Configuration for Gert-Steyn.github.io
 * ------------------------------------------------
 * Edit this file to customize your bio, links, and featured projects.
 * Public repositories are also fetched automatically from the GitHub API
 * for `githubUsername` and merged with your curated featured projects.
 */
window.PORTFOLIO_CONFIG = {
  githubUsername: 'Gert-Steyn',
  displayName: 'Gert Steyn',
  initials: 'GS',
  role: 'Software Developer & Open-Source Builder',
  tagline: 'Crafting clean software, developer tools, and interactive web experiences.',
  statusText: 'Open to interesting projects',
  email: '', // Optional: add your email to enable the one-click copy email button

  links: {
    github: 'https://github.com/Gert-Steyn',
    linkedin: '', // Optional: e.g. 'https://linkedin.com/in/...'
    website: 'https://gert-steyn.github.io',
  },

  /**
   * Spotlight Hero Card (the vibrant magenta card in the dashboard).
   * If `repo` matches one of your GitHub repos, its live stars & URL are linked automatically.
   */
  spotlight: {
    kicker: 'Featured Spotlight',
    title: 'fizzctl',
    description:
      'Flagship open-source project built in Rust — synced live with GitHub.',
    progressPercent: 100,
    progressLabel: 'Live GitHub Sync Active',
    ctaLabel: 'View fizzctl',
    ctaUrl: 'https://github.com/Gert-Steyn/fizzctl',
    repo: 'fizzctl',
  },

  /**
   * Curated Featured Projects
   * -------------------------
   * Add your flagship repos here! When `repo` matches a public GitHub repo under
   * `Gert-Steyn`, its live stars, forks, language, and last-updated timestamp are
   * merged automatically. You can also list non-GitHub or upcoming projects here.
   *
   * Supported `accent` values: 'cyan' | 'coral' | 'amber' | 'purple' | 'lime' | 'blue'
   * Supported `status` values: 'Featured' | 'Active' | 'Beta' | 'Experiment'
   */
  featuredProjects: [
    {
      repo: 'fizzctl',
      title: 'fizzctl',
      tagline: 'Flagship Software',
      description: '', // Auto-populated from your GitHub repo description
      language: 'Rust',
      topics: [],
      accent: 'amber',
      status: 'Featured',
      demoUrl: '',
      repoUrl: 'https://github.com/Gert-Steyn/fizzctl',
    },
  ],
};
