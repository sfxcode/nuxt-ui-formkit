import { defineConfig } from 'vitepress'
import pkg from '../../package.json' with { type: 'json' }
import { writeLlmsFiles } from './llms'

const siteUrl = 'https://sfxcode.github.io/nuxt-ui-formkit'
const siteDescription = 'FormKit integration for Nuxt UI - Seamlessly connect FormKit form handling with Nuxt UI components'

export default defineConfig({
  title: 'Nuxt UI FormKit',
  description: siteDescription,

  lang: 'en-US',

  // Base URL for deployment
  base: '/nuxt-ui-formkit/',

  // Sitemap configuration
  sitemap: {
    hostname: siteUrl,
  },

  // llms.txt, llms-full.txt and a Markdown copy of every page, for language models
  buildEnd: (config) => {
    writeLlmsFiles(config, siteUrl, 'Nuxt UI FormKit', siteDescription)
  },

  // Enhanced metadata for better SEO
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#00dc82' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:locale', content: 'en' }],
    ['meta', { name: 'og:site_name', content: 'Nuxt UI FormKit' }],
    ['meta', { name: 'og:title', content: 'Nuxt UI FormKit - Form Builder for Nuxt' }],
    ['meta', { name: 'og:description', content: 'FormKit integration for Nuxt UI - Build beautiful forms with FormKit and Nuxt UI components' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'Nuxt UI FormKit' }],
    ['meta', { name: 'twitter:description', content: 'FormKit integration for Nuxt UI - Build beautiful forms' }],
  ],

  // Clean URLs
  cleanUrls: true,

  // Last updated timestamp
  lastUpdated: true,

  // Ignore dead links during build (for external links)
  ignoreDeadLinks: false,

  // Build performance optimizations
  vite: {
    build: {
      chunkSizeWarningLimit: 1000,
    },
  },

  // Markdown configuration
  markdown: {
    theme: {
      light: 'github-light',
      dark: 'github-dark',
    },
    lineNumbers: true,
    // Code copy button
    config: () => {
      // Additional markdown-it plugins can be added here
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Nuxt UI FormKit',

    // Enhanced navigation with active highlighting
    nav: [
      { text: 'Home', link: '/', activeMatch: '^/$' },
      { text: 'Guide', link: '/getting-started/installation', activeMatch: '/getting-started/' },
      { text: 'Components', link: '/components/inputs', activeMatch: '/components/' },
      { text: 'Examples', link: '/examples/', activeMatch: '/examples/' },
      {
        text: 'Playground',
        link: 'https://nuxt-ui-formkit.netlify.app/',
      },
      {
        text: pkg.version,
        items: [
          { text: 'Changelog', link: 'https://github.com/sfxcode/nuxt-ui-formkit/blob/main/CHANGELOG.md' },
          { text: 'Contributing', link: 'https://github.com/sfxcode/nuxt-ui-formkit/blob/main/.github/CONTRIBUTING.md' },
        ],
      },
    ],

    // Enhanced sidebar with collapsible groups
    sidebar: [
      {
        text: 'Getting Started',
        collapsed: false,
        items: [
          { text: 'Installation', link: '/getting-started/installation' },
          { text: 'Quick Start', link: '/getting-started/quick-start' },
          { text: 'Schema-Based Forms', link: '/getting-started/schema-forms' },
          { text: 'Server-Side Rendering', link: '/getting-started/ssr' },
          { text: 'Styling', link: '/getting-started/styling' },
          { text: 'Generating Forms with AI', link: '/getting-started/ai-forms' },
          { text: 'Known Limitations', link: '/getting-started/known-limitations' },
          { text: 'Migrating to 2.0', link: '/getting-started/migration-2.0' },
          { text: 'Custom Inputs and Plugins', link: '/getting-started/customizing' },
          { text: 'Troubleshooting', link: '/getting-started/troubleshooting' },
          { text: 'Testing', link: '/getting-started/testing' },
        ],
      },
      {
        text: 'Components',
        collapsed: false,
        items: [
          { text: 'Input Components', link: '/components/inputs' },
          { text: 'Output Components', link: '/components/outputs' },
          { text: 'Repeater', link: '/components/repeater' },
          { text: 'Repeater: Drag Configuration', link: '/components/repeater-drag-configuration' },
          { text: 'Multi-Step', link: '/components/multi-step' },
          { text: 'FUDataView', link: '/components/data-view' },
          { text: 'FUDataEdit', link: '/components/data-edit' },
          { text: 'FUAutoForm', link: '/components/auto-form' },
          { text: 'Standard Schema Validation', link: '/components/standard-schema' },
          { text: 'useFormKitOverlay', link: '/components/overlay' },
          { text: 'useFormKitEditor', link: '/components/input-editor' },
        ],
      },
      {
        text: 'API Reference',
        collapsed: false,
        items: [
          { text: 'Public API', link: '/api/public-api' },
          { text: 'Utilities', link: '/api/utilities' },
        ],
      },
      {
        text: 'Examples',
        collapsed: false,
        items: [
          { text: 'Overview', link: '/examples/' },
        ],
      },
    ],

    // Table of contents configuration
    outline: {
      level: [2, 3],
      label: 'On this page',
    },

    // Social links
    socialLinks: [
      { icon: 'github', link: 'https://github.com/sfxcode/nuxt-ui-formkit' },
    ],

    // Footer
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024-present sfxcode',
    },

    // Enhanced search with local provider
    search: {
      provider: 'local',
      options: {
        detailedView: true,
        miniSearch: {
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: {
              title: 4,
              text: 2,
              titles: 1,
            },
          },
        },
      },
    },

    // Edit link configuration
    editLink: {
      pattern: 'https://github.com/sfxcode/nuxt-ui-formkit/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },

    // Last updated text
    lastUpdated: {
      text: 'Updated at',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short',
      },
    },

    // Return to top
    returnToTopLabel: 'Return to top',

    // Sidebar menu label for mobile
    sidebarMenuLabel: 'Menu',

    // Dark mode switch label
    darkModeSwitchLabel: 'Appearance',

    // Light/dark mode switch title
    lightModeSwitchTitle: 'Switch to light theme',
    darkModeSwitchTitle: 'Switch to dark theme',

    // External link icon
    externalLinkIcon: true,

    // Doc footer navigation
    docFooter: {
      prev: 'Previous page',
      next: 'Next page',
    },
  },
})
