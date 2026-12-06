import { z } from "zod";

import {
  createProjectSchema,
  projectSchema,
} from "@/features/projects/schemas/project.schema";

// -----------------------------------------------------------------------------
// Mock projects
// -----------------------------------------------------------------------------

const mockProjects = [
  {
    title: "Todomoro",
    order: 1,
    isFeatured: true,
    status: "published",
    isCompleted: true,
    type: "Full-Stack Productivity Application",
    role: "Full-Stack Developer",
    duration: null,
    publishedAt: new Date("2026-11-08"),
    links: {
      liveDemo: "https://todomoro.vercel.app",
      sourceCode: "https://github.com/aehamdy/todomoro-app",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#3F52C8",
      background: "#F3F4FF",
      primaryForeground: "#171D45",
      secondaryForeground: "#59618A",
      contrastForeground: "#FFFFFF",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544545/Thumbnail_Cover_Frame.webp",
      publicId: "personal-portfolio/projects/todomoro/Thumbnail_Cover_Frame",
      alt: "Todomoro productivity application thumbnail",
      width: 1800,
      height: 1300,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544535/1-Overview.webp",
        publicId: "personal-portfolio/projects/todomoro/1-Overview",
        alt: "Todomoro overview dashboard showing productivity summaries, today's tasks, schedule, and recent projects",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544535/2-Task_Management.webp",
        publicId: "personal-portfolio/projects/todomoro/2-Task_Management",
        alt: "Todomoro task management interface showing organized tasks and task details",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544536/3-Project_Management.webp",
        publicId: "personal-portfolio/projects/todomoro/3-Project_Management",
        alt: "Todomoro projects interface showing organized projects and their associated tasks",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544537/4-Pomodoro_Timer.webp",
        publicId: "personal-portfolio/projects/todomoro/4-Pomodoro_Timer",
        alt: "Todomoro Pomodoro timer widget for managing focus and break sessions",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544538/5-Pomdoro_Customization.webp",
        publicId:
          "personal-portfolio/projects/todomoro/5-Pomdoro_Customization",
        alt: "Todomoro Pomodoro settings for customizing timer durations, automation, alarms, and background sounds",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544541/7-Authentication.webp",
        publicId: "personal-portfolio/projects/todomoro/7-Authentication",
        alt: "Todomoro authentication interface showing account access and user sign-in",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544542/8-Themes.webp",
        publicId: "personal-portfolio/projects/todomoro/8-Themes",
        alt: "Todomoro application interface displayed in different customizable color themes",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544543/9-Responsive_Design.webp",
        publicId: "personal-portfolio/projects/todomoro/9-Responsive_Design",
        alt: "Todomoro responsive interface across desktop, tablet, and mobile devices",
        width: 1440,
        height: 1024,
      },
    ],

    slug: "todomoro",
    summary:
      "A full-stack productivity application combining task management, project organization, customizable Pomodoro sessions, and productivity analytics.",
    overview:
      "Todomoro is a full-stack productivity application built with the MERN stack and TypeScript. It brings task management, project organization, focused work sessions, and productivity analytics together in one customizable workspace. The application focuses on maintainability, reliable data handling, and a consistent user experience through secure authentication, responsive layouts, modern animations, and customizable color themes.",

    tags: [
      "Productivity",
      "Task Management",
      "Project Management",
      "Pomodoro",
      "Full-Stack Application",
    ],

    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "Material UI",
      "Tailwind CSS",
      "Motion",
      "TanStack Query",
      "React Hook Form",
      "Zod",
      "Axios",
      "Day.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "JWT",
      "REST API",
    ],

    features: [
      {
        title: "Task Management",
        description:
          "Create, edit, delete, prioritize, and complete tasks with support for due dates, notes, and nested subtasks.",
      },
      {
        title: "Project Organization",
        description:
          "Organize related tasks into projects while retaining the flexibility to manage independent tasks.",
      },
      {
        title: "Interactive Pomodoro Timer",
        description:
          "Manage focused work sessions with configurable focus, short break, and long break durations, including automatic session transitions.",
      },
      {
        title: "Timer Customization",
        description:
          "Personalize timer behavior with automation preferences, multiple alarm options, adjustable volume, and built-in background sounds.",
      },
      {
        title: "Task-Aware Focus Sessions",
        description:
          "Associate completed Pomodoro sessions with tasks and projects to provide context for focused work and productivity tracking.",
      },
      {
        title: "Productivity Analytics",
        description:
          "Explore daily, weekly, and monthly statistics, including focus time, completed sessions, and task and project breakdowns.",
      },
      {
        title: "Secure Authentication",
        description:
          "Register and sign in securely with JWT authentication, HTTP-only cookies, protected routes, and CSRF protection.",
      },
      {
        title: "Customizable Appearance",
        description:
          "Personalize the workspace with 12 color themes and preferences for timer behavior, task organization, and completion sounds.",
      },
      {
        title: "Responsive Dashboard",
        description:
          "Access an adaptive dashboard with responsive navigation, reusable interface components, and modern page animations.",
      },
    ],

    keyHighlights: [
      "Complete MERN stack application developed with TypeScript.",
      "Scalable feature-based frontend and backend architecture.",
      "Secure authentication using JWT, HTTP-only cookies, and CSRF protection.",
      "Comprehensive task and project management workflows.",
      "Customizable Pomodoro timer with alarms and background sounds.",
      "Task-aware focus sessions and productivity tracking.",
      "Daily, weekly, and monthly productivity analytics.",
      "12 customizable application color themes.",
      "Responsive interface with modern animations.",
      "Reusable components and centralized API and server-state management.",
    ],

    challenges: [
      {
        problem:
          "Building a comprehensive productivity application that combines task management, project organization, and focused work sessions into one cohesive experience. The application also needed secure authentication, reliable data management, customizable user preferences, and meaningful productivity analytics while maintaining a responsive and intuitive interface.",

        solution:
          "Developed a full-stack MERN application using TypeScript and a feature-based architecture. Implemented secure JWT authentication with HTTP-only cookies and CSRF protection, comprehensive task and project management, and a customizable Pomodoro timer with automatic transitions, alarms, and background sounds. Integrated task-aware focus sessions and daily, weekly, and monthly productivity analytics. Used TanStack Query for server-state management, React Hook Form and Zod for structured form validation, and a centralized Material UI theme system for 12 customizable color themes. Completed the experience with responsive layouts, adaptive navigation, and modern interface animations.",
      },
    ],

    blocks: [],
  },
  {
    title: "Athlo Store",
    order: 2,
    isFeatured: true,
    status: "published",
    isCompleted: true,
    type: "E-Commerce Website",
    role: "Frontend Developer",
    duration: "3 months",
    publishedAt: new Date("2026-09-20"),
    links: {
      liveDemo: "https://athlo-store.vercel.app/",
      sourceCode: "https://github.com/aehamdy/athlo-store",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#4BD349",
      background: "#F3FFF1",
      primaryForeground: "#153516",
      secondaryForeground: "#4D704B",
      contrastForeground: "#102A10",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544653/athlo-store-thumbnail.webp",
      publicId: "personal-portfolio/projects/athlo-store/athlo-store-thumbnail",
      alt: "Athlo Store sportswear e-commerce storefront",
      width: 1800,
      height: 1300,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544643/athlo-store-image1.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image1",
        alt: "Athlo Store e-commerce interface showcasing its sportswear shopping experience",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544644/athlo-store-image2.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image2",
        alt: "Athlo Store storefront displaying its product browsing experience",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544646/athlo-store-image3.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image3",
        alt: "Athlo Store interface demonstrating its product discovery and shopping experience",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544647/athlo-store-image4.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image4",
        alt: "Athlo Store sportswear shopping interface",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544649/athlo-store-image5.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image5",
        alt: "Athlo Store e-commerce application interface",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544650/athlo-store-image6.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image6",
        alt: "Athlo Store responsive sportswear storefront interface",
        width: 1440,
        height: 1024,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544652/athlo-store-image7.webp",
        publicId: "personal-portfolio/projects/athlo-store/athlo-store-image7",
        alt: "Athlo Store e-commerce shopping experience",
        width: 1440,
        height: 1024,
      },
    ],

    slug: "athlo-store",

    summary:
      "Modern sportswear e-commerce storefront with multilingual shopping and checkout experiences.",

    overview:
      "Athlo Store is a modern sportswear e-commerce storefront built with Next.js, React, and TypeScript. It provides a complete shopping experience with product discovery, search and filtering, product details, cart management, authentication, shipping selection, and checkout workflows. The application also supports English and Arabic localization with RTL layouts.",

    tags: [
      "E-commerce",
      "Sportswear",
      "Online Store",
      "Next.js",
      "Multilingual",
    ],

    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS v4",
      "Shadcn UI",
      "TanStack Query",
      "React Hook Form",
      "Zod",
      "Axios",
      "next-intl",
      "Zustand",
      "Lucide React",
      "Responsive Design",
      "REST API",
    ],

    features: [
      {
        title: "Product Discovery",
        description:
          "Allows customers to explore sportswear products through organized categories, search, filtering, and sorting.",
      },
      {
        title: "Product Details",
        description:
          "Provides detailed product information, images, pricing, and related product recommendations.",
      },
      {
        title: "Shopping Cart",
        description:
          "Supports cart management with product quantity updates and dynamic order summaries.",
      },
      {
        title: "Checkout Experience",
        description:
          "Provides a multi-step checkout workflow with shipping method selection and order information.",
      },
      {
        title: "Customer Authentication",
        description:
          "Includes sign-in, forgot password, and verification-code flows for customer account access.",
      },
      {
        title: "Account Management",
        description:
          "Allows customers to manage their profiles and account information.",
      },
      {
        title: "Multilingual Experience",
        description:
          "Supports English and Arabic localization, including right-to-left layouts and language-specific typography.",
      },
      {
        title: "Form Validation",
        description:
          "Uses React Hook Form and Zod to manage structured forms and provide reliable client-side validation.",
      },
      {
        title: "Responsive Interface",
        description:
          "Provides an adaptable shopping experience across desktop, tablet, and mobile devices.",
      },
    ],

    keyHighlights: [
      "Built a complete sportswear e-commerce storefront with shopping and checkout workflows.",
      "Used Next.js App Router with a scalable feature-based frontend architecture.",
      "Implemented English and Arabic localization with full RTL support.",
      "Developed reusable UI components and structured form systems.",
      "Integrated API-driven product and commerce data with TanStack Query.",
      "Designed responsive and accessibility-focused user interfaces.",
    ],

    challenges: [
      {
        problem:
          "Building a modern e-commerce storefront required coordinating complex product data, authentication, cart management, checkout workflows, API integration, and multilingual support while maintaining a consistent shopping experience.",

        solution:
          "Developed the storefront using Next.js App Router and a feature-based architecture. Implemented product discovery with search, filtering, and category browsing; developed shopping cart and multi-step checkout workflows with shipping selection; added authentication and account flows; used React Hook Form and Zod for form validation; integrated TanStack Query for server-state management and API synchronization; and implemented English and Arabic localization with RTL support using next-intl.",
      },
    ],

    blocks: [],
  },
  {
    title: "Athlo Dashboard",
    order: 3,
    isFeatured: true,
    status: "published",
    isCompleted: true,
    type: "Management Dashboard",
    role: "Frontend Developer",
    duration: "3 months",
    publishedAt: new Date("2026-10-15"),
    links: {
      liveDemo: "https://athlo-dashboard.vercel.app/",
      sourceCode: "https://github.com/aehamdy/athlo-dashboard",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#99E69C",
      background: "#F5FFF5",
      primaryForeground: "#183D24",
      secondaryForeground: "#54745A",
      contrastForeground: "#17351D",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544603/thumbnail.webp",
      publicId: "personal-portfolio/projects/athlo-dashboard/thumbnail",
      alt: "Athlo Dashboard overview page displaying the sports retail management interface",
      width: 3490,
      height: 2617,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544594/1.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/1-Authentication",
        alt: "Athlo Dashboard authentication interface for accessing the management platform",
        width: 3744,
        height: 2808,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544595/2-Insights.webp",
        publicId: "personal-portfolio/projects/athlo-dashboard/2-Insights",
        alt: "Athlo Dashboard analytics overview presenting business insights and performance metrics",
        width: 3613,
        height: 2709,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544596/3-Product_Management.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/3-Product_Management",
        alt: "Athlo Dashboard product management interface for organizing sports retail products",
        width: 3542,
        height: 2656,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544598/4-Product_Workflow.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/4-Product_Workflow",
        alt: "Athlo Dashboard multi-step product management workflow",
        width: 3665,
        height: 2748,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544599/5-Different_Operations.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/5-Different_Operations",
        alt: "Athlo Dashboard interface for managing different sports retail business operations",
        width: 2833,
        height: 2124,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544600/6-Detailed_Order.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/6-Detailed_Order",
        alt: "Athlo Dashboard detailed order view showing order information and management options",
        width: 2972,
        height: 2229,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544601/7-Invoice_System.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/7-Invoice_System",
        alt: "Athlo Dashboard invoice management interface for viewing and handling order invoices",
        width: 3106,
        height: 2329,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795544601/7-Invoice_System.webp",
        publicId:
          "personal-portfolio/projects/athlo-dashboard/7-Invoice_System",
        alt: "Athlo Dashboard invoice management interface for viewing and handling order invoices",
        width: 3106,
        height: 2329,
      },
    ],

    slug: "athlo-dashboard",

    summary:
      "Enterprise-grade sports retail management platform for handling products, orders, inventory, and business analytics.",

    overview:
      "Athlo Dashboard is a sports retail management platform built with React 19 and TypeScript. It brings essential business operations into one interface, including product management, e-commerce and POS order tracking, inventory control, and analytics reporting. The application emphasizes scalable architecture, reusable components, efficient data handling, and performance-focused frontend engineering.",

    tags: [
      "Dashboard",
      "Enterprise",
      "Sports Retail",
      "Business Management",
      "Data Visualization",
    ],

    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "TanStack Query",
      "TanStack Table",
      "React Hook Form",
      "Zod",
      "Axios",
      "React PDF",
      "Tailwind CSS",
      "Shadcn UI",
      "Recharts",
      "React Router",
      "JWT Authentication",
      "Lazy Loading",
      "Code Splitting",
    ],

    features: [
      {
        title: "Analytics Dashboard",
        description:
          "Presents business performance through interactive charts, key performance indicators, and analytical reports.",
      },
      {
        title: "Product Management",
        description:
          "Supports product creation and management through multi-step forms, product variants, image uploads, and inventory handling.",
      },
      {
        title: "Order Management",
        description:
          "Provides tools for managing e-commerce and point-of-sale orders, viewing detailed order information, and handling invoices.",
      },
      {
        title: "Advanced Data Tables",
        description:
          "Uses reusable data tables with server-side pagination, sorting, filtering, and search capabilities.",
      },
      {
        title: "Authentication",
        description:
          "Protects application access with JWT authentication, automatic token refresh, and protected routes.",
      },
      {
        title: "Form Validation",
        description:
          "Uses React Hook Form and Zod to provide structured forms and real-time validation.",
      },
      {
        title: "File and Image Uploads",
        description:
          "Supports uploading product images and handling files within product management workflows.",
      },
      {
        title: "Performance Optimization",
        description:
          "Uses lazy loading, code splitting, caching, and memoization to improve application performance.",
      },
      {
        title: "Responsive Interface",
        description:
          "Provides adaptable dashboard layouts and data tables across different screen sizes.",
      },
    ],

    keyHighlights: [
      "Developed a feature-based architecture designed for scalability and maintainability.",
      "Built reusable component systems with 25+ reusable components.",
      "Implemented advanced product management with multi-step workflows and product variant handling.",
      "Developed interactive analytics dashboards with charts and KPI reporting.",
      "Optimized data fetching and caching using TanStack Query.",
      "Applied lazy loading, code splitting, and memoization techniques to improve performance.",
      "Built enterprise-oriented interfaces for sports retail business operations.",
    ],

    challenges: [
      {
        problem:
          "Sports retail businesses require managing interconnected workflows, including e-commerce orders, POS operations, product variants, inventory tracking, and business analytics. Handling these operations in a unified interface while maintaining scalability and efficient data management introduces significant frontend complexity.",

        solution:
          "Built a scalable frontend architecture using React 19 and TypeScript with a feature-based structure. Developed advanced product management workflows with multi-step forms, variant handling, image uploads, and validation. Created reusable data table systems with pagination, filtering, sorting, and debounced search. Integrated interactive analytics dashboards and KPI reporting, implemented JWT authentication with automatic token refresh, and optimized application performance using lazy loading, code splitting, TanStack Query caching, and memoization.",
      },
      {
        problem:
          "Complex dashboard modules required consistent interfaces and reusable interactions without duplicating implementation across different business operations.",

        solution:
          "Developed a reusable component system and shared feature patterns to maintain UI consistency, simplify development, and improve long-term maintainability.",
      },
    ],

    blocks: [],
  },
  {
    title: "Brewhaus",
    order: 4,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Coffee Shop Landing Page",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-12-07"),
    links: {
      liveDemo: "https://thebrewhaus.netlify.app/",
      sourceCode: "https://github.com/aehamdy/brewhaus",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#2E5A27",
      background: "#F3F6EF",
      primaryForeground: "#172719",
      secondaryForeground: "#53664F",
      contrastForeground: "#FFFFFF",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795556902/brewhaus-1.webp",
      publicId: "personal-portfolio/projects/brewhaus/brewhaus-1",
      alt: "Brewhaus coffee shop website homepage showcasing its visual identity and design",
      width: 1600,
      height: 1200,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795556903/brewhaus-2.webp",
        publicId: "personal-portfolio/projects/brewhaus/brewhaus-2",
        alt: "Brewhaus coffee shop website presenting its coffee shop content and layout",
        width: 1600,
        height: 1200,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795556903/brewhaus-3.webp",
        publicId: "personal-portfolio/projects/brewhaus/brewhaus-3",
        alt: "Brewhaus website section showcasing its coffee shop experience",
        width: 1600,
        height: 1200,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795556903/brewhaus-4.webp",
        publicId: "personal-portfolio/projects/brewhaus/brewhaus-4",
        alt: "Brewhaus coffee shop website layout with its responsive visual presentation",
        width: 1600,
        height: 1200,
      },
    ],

    slug: "brewhaus",

    summary:
      "A visually engaging coffee shop website featuring responsive layouts and smooth GSAP-powered animations.",

    overview:
      "Brewhaus is a coffee shop website built with Next.js, Tailwind CSS, and GSAP. Developed over four days, the project focuses on creating an engaging web experience through responsive layouts, polished visual presentation, and smooth animations.",

    tags: [
      "Landing Page",
      "Coffee Shop",
      "Responsive Design",
      "GSAP Animations",
    ],

    technologies: ["Next.js", "Tailwind CSS", "GSAP"],

    features: [
      {
        title: "Responsive Layout",
        description:
          "Adapts the website layout to different screen sizes and devices using modern CSS layout techniques.",
      },
      {
        title: "Animated User Experience",
        description:
          "Uses GSAP to create smooth animations that enhance the visual presentation and user experience.",
      },
      {
        title: "Modern Website Design",
        description:
          "Presents the coffee shop through a visually engaging interface and carefully arranged content.",
      },
      {
        title: "Flexible Layout Structure",
        description:
          "Uses CSS Grid and Flexbox to organize content into adaptable and maintainable layouts.",
      },
      {
        title: "Reusable Styling",
        description:
          "Uses Tailwind CSS utility classes to build consistent styling and responsive components.",
      },
      {
        title: "Next.js Application",
        description:
          "Uses Next.js as the foundation for building and organizing the website.",
      },
    ],

    keyHighlights: [
      "Designed and developed a coffee shop website in four days.",
      "Built responsive layouts using CSS Grid and Flexbox.",
      "Integrated GSAP animations to enhance the browsing experience.",
      "Used Next.js and Tailwind CSS to build the frontend.",
    ],

    challenges: [
      {
        problem:
          "Building responsive layouts that adapt consistently to different screen sizes and devices.",

        solution:
          "Used CSS Grid and Flexbox to create flexible layouts that adjust to different viewport sizes while maintaining a consistent visual structure.",
      },
      {
        problem:
          "Creating an engaging visual experience without making website interactions feel distracting or overwhelming.",

        solution:
          "Used GSAP to implement smooth animations that enhance the presentation and add motion to the browsing experience.",
      },
    ],

    blocks: [],
  },
  {
    title: "K-Lane",
    order: 5,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Coffee Shop Landing Page",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-12-13"),
    links: {
      liveDemo: "https://klane.netlify.app/",
      sourceCode: "https://github.com/aehamdy/k-lane",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#5A1AC8",
      background: "#F6F1FF",
      primaryForeground: "#241044",
      secondaryForeground: "#665580",
      contrastForeground: "#FFFFFF",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795561486/k-lane-thumbnail.webp",
      publicId: "personal-portfolio/projects/k-lane/k-lane-thumbnail",
      alt: "K-Lane coffee shop website landing page",
      width: 1920,
      height: 1440,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795561486/k-lane-thumbnail.webp",
        publicId: "personal-portfolio/projects/k-lane/k-lane-thumbnail",
        alt: "K-Lane coffee shop website landing page",
        width: 1920,
        height: 1440,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795561487/k-lane-pages.webp",
        publicId: "personal-portfolio/projects/k-lane/k-lane-pages",
        alt: "K-Lane website pages and content layouts",
        width: 1920,
        height: 1440,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795561510/k-lane-overview.webp",
        publicId: "personal-portfolio/projects/k-lane/k-lane-overview",
        alt: "K-Lane website design overview",
        width: 1920,
        height: 1440,
      },
    ],

    slug: "k-lane",

    summary:
      "A responsive coffee shop website featuring a polished layout and smooth GSAP-powered animations.",

    overview:
      "K-Lane is a coffee shop website built with Next.js, Tailwind CSS, and GSAP. The project focuses on creating a responsive browsing experience with layouts that adapt across screen sizes and smooth animations that enhance the presentation. Completed in four days, it demonstrates frontend development skills in responsive design, modern styling, and animation.",

    tags: [
      "Landing Page",
      "Coffee Shop",
      "Responsive Design",
      "GSAP Animations",
    ],

    technologies: ["Next.js", "Tailwind CSS", "GSAP", "Netlify"],

    features: [
      {
        title: "Responsive Layout",
        description:
          "Layouts built to adapt to different screen sizes and provide a consistent browsing experience across devices.",
      },
      {
        title: "Modern Styling",
        description:
          "Tailwind CSS utilities used to build and maintain the website's visual layout and styling.",
      },
      {
        title: "GSAP Animations",
        description:
          "GSAP used to add motion and bring more visual engagement to the website.",
      },
      {
        title: "Flexible Layout Structure",
        description:
          "CSS Grid and Flexbox used to organize content and create adaptable page layouts.",
      },
    ],

    keyHighlights: [
      "Built with Next.js and Tailwind CSS.",
      "Responsive layouts using CSS Grid and Flexbox.",
      "GSAP-powered animations for a more engaging experience.",
      "Deployed and publicly accessible through Netlify.",
    ],

    challenges: [
      {
        problem:
          "Building responsive layouts that adapt to different screen sizes and devices.",

        solution:
          "Used CSS Grid and Flexbox to create flexible layouts that adjust to different viewport sizes.",
      },
    ],

    blocks: [],
  },
  {
    title: "Sawad Portfolio",
    order: 6,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Personal Portfolio Website",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-07-22"),
    links: {
      liveDemo: "https://sawad-webfolio.vercel.app/",
      sourceCode: "https://github.com/aehamdy/sawad-portfolio",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#FF4B06",
      background: "#FFF5EF",
      primaryForeground: "#351507",
      secondaryForeground: "#79533F",
      contrastForeground: "#351507",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795562635/sawad-thumbnail.webp",
      publicId: "personal-portfolio/projects/sawad-portfolio/sawad-thumbnail",
      alt: "Sawad personal portfolio website showcasing its visual design",
      width: 2400,
      height: 1800,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795562635/sawad-thumbnail.webp",
        publicId: "personal-portfolio/projects/sawad-portfolio/sawad-thumbnail",
        alt: "Sawad personal portfolio website overview",
        width: 2400,
        height: 1800,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795562675/gallery-1.webp",
        publicId: "personal-portfolio/projects/sawad-portfolio/gallery-1",
        alt: "Sawad portfolio website interface and layout",
        width: 1400,
        height: 950,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795562927/gallery-2.webp",
        publicId: "personal-portfolio/projects/sawad-portfolio/gallery-2",
        alt: "Sawad portfolio website additional page and content layout",
        width: 1400,
        height: 950,
      },
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795562930/gallery-3.webp",
        publicId: "personal-portfolio/projects/sawad-portfolio/gallery-3",
        alt: "Sawad portfolio website project presentation",
        width: 1400,
        height: 950,
      },
    ],

    slug: "sawad-portfolio",

    summary:
      "A personal portfolio website built to showcase frontend development skills and projects through animated transitions and dynamic navigation.",

    overview:
      "Sawad is a personal portfolio website developed with React, React Router, Tailwind CSS, and Motion. It provides a dedicated space to present frontend development skills and projects through a clean layout, animated transitions, and dynamic routing. The project also involved refining application behavior through improved state management, debounced live search, more accessible modal interactions, and performance debugging. It was completed in three days.",

    tags: [
      "Portfolio",
      "Personal Website",
      "Frontend Development",
      "Motion Design",
    ],

    technologies: ["React", "React Router DOM", "Tailwind CSS", "Motion"],

    features: [
      {
        title: "Animated Transitions",
        description:
          "Motion-powered animations and transitions that make navigation and interactions feel more engaging.",
      },
      {
        title: "Dynamic Routing",
        description:
          "React Router DOM used to organize navigation and provide route-based access to different sections.",
      },
      {
        title: "Project Showcase",
        description:
          "A portfolio presentation designed to highlight frontend development skills and selected projects.",
      },
      {
        title: "Responsive Interface",
        description:
          "Tailwind CSS used to build flexible layouts that adapt to different screen sizes.",
      },
      {
        title: "Optimized State Management",
        description:
          "Context API and useReducer used to organize and optimize cart state management.",
      },
      {
        title: "Debounced Live Search",
        description:
          "Debouncing applied to live search to avoid unnecessary updates while users enter search queries.",
      },
      {
        title: "Accessible Modal Interaction",
        description:
          "A custom modal implementation was replaced with an improved alternative to provide better accessibility.",
      },
    ],

    keyHighlights: [
      "Built with React and a component-based architecture.",
      "Dynamic navigation using React Router DOM.",
      "Animated transitions using Motion.",
      "Optimized cart state management with Context API and useReducer.",
      "Debounced live search for more efficient interactions.",
      "Improved modal accessibility and refined application performance.",
    ],

    challenges: [
      {
        problem:
          "Refining application state management, navigation, search interactions, and modal accessibility while improving the overall user experience.",

        solution:
          "Optimized cart state with Context API and useReducer, refined routing with React Router, introduced debouncing for live search, replaced the custom modal with a more accessible alternative, and improved performance through debugging.",
      },
    ],

    blocks: [],
  },
  {
    title: "TypeTally",
    order: 7,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Text Analysis Web Application",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-08-15"),
    links: {
      liveDemo: "https://type-tally.vercel.app/",
      sourceCode: "https://github.com/aehamdy/TypeTally",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#F9A6FE",
      background: "#FFF5FF",
      primaryForeground: "#39183D",
      secondaryForeground: "#795D7B",
      contrastForeground: "#35143A",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795563658/type-tally.webp",
      publicId: "personal-portfolio/projects/typetally/type-tally",
      alt: "TypeTally real-time character and word counting application",
      width: 720,
      height: 516,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795563658/type-tally.webp",
        publicId: "personal-portfolio/projects/typetally/type-tally",
        alt: "TypeTally text analysis interface displaying character and word counts",
        width: 720,
        height: 516,
      },
    ],

    slug: "type-tally",

    summary:
      "A lightweight text analysis application that provides real-time character and word counting with instant feedback.",

    overview:
      "TypeTally is a real-time text analysis application built with React, TypeScript, and Tailwind CSS. It helps writers, developers, and content creators analyze their text through instant character and word counts as they type. The project focuses on delivering a clean, distraction-free interface, responsive layouts, and immediate feedback through a lightweight and reactive user experience.",

    tags: [
      "Web Application",
      "Text Analysis",
      "Utility Tool",
      "Real-Time Interaction",
    ],

    technologies: ["React", "TypeScript", "Tailwind CSS"],

    features: [
      {
        title: "Real-Time Character Counting",
        description:
          "Automatically counts characters as users enter or modify text, providing immediate updates without requiring manual actions.",
      },
      {
        title: "Live Word Counting",
        description:
          "Tracks the number of words in the entered text and updates the result instantly as the content changes.",
      },
      {
        title: "Instant Typing Feedback",
        description:
          "Provides immediate text analysis through reactive UI updates, keeping results synchronized with user input.",
      },
      {
        title: "Responsive Interface",
        description:
          "Adapts the application layout to different screen sizes for a consistent experience across devices.",
      },
      {
        title: "Minimal User Experience",
        description:
          "Uses a clean, typography-focused interface that keeps attention on the text and its analysis.",
      },
      {
        title: "Interactive Text Analysis",
        description:
          "Combines character and word counting into a straightforward interface for quickly analyzing written content.",
      },
    ],

    keyHighlights: [
      "Real-time character and word counting.",
      "Instant feedback as users type.",
      "Built with React and TypeScript.",
      "Responsive, typography-focused interface.",
      "Minimal and distraction-free user experience.",
      "Lightweight text analysis functionality.",
    ],

    challenges: [
      {
        problem:
          "Implementing real-time text analysis while maintaining responsive rendering and a clean user experience.",

        solution:
          "Built reactive counting logic to update character and word totals as users type, while keeping the interface minimal and the rendering experience responsive.",
      },
    ],

    blocks: [],
  },
  {
    title: "Snow Dashboard UI",
    order: 8,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Dashboard UI",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-08-01"),
    links: {
      liveDemo: "https://snow-ui-dashboard.vercel.app/",
      sourceCode: "https://github.com/aehamdy/snowui-dashboard",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#AD74FE",
      background: "#F8F3FF",
      primaryForeground: "#271444",
      secondaryForeground: "#66547F",
      contrastForeground: "#24113E",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564060/snow-ui-dashboard.webp",
      publicId:
        "personal-portfolio/projects/snow-dashboard-ui/snow-ui-dashboard",
      alt: "SnowUI dashboard interface",
      width: 1200,
      height: 860,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564060/snow-ui-dashboard.webp",
        publicId:
          "personal-portfolio/projects/snow-dashboard-ui/snow-ui-dashboard",
        alt: "SnowUI dashboard interface",
        width: 1200,
        height: 860,
      },
    ],

    slug: "snowui-dashboard",

    summary:
      "A responsive React dashboard built with TypeScript and Tailwind CSS, featuring API-driven content, interactive search, and a custom keyboard-accessible search panel.",

    overview:
      "SnowUI Dashboard is a responsive dashboard interface developed as part of a frontend technical assessment. It demonstrates practical experience building modern React interfaces, fetching and displaying API data, and implementing interactive features. The application includes post data from JSONPlaceholder, search by user and keyword, a custom search panel with keyboard shortcut activation, and a light and dark mode toggle.",

    tags: [
      "Dashboard",
      "React",
      "API Integration",
      "Search",
      "Responsive Design",
    ],

    technologies: ["React", "Context API", "TypeScript", "Tailwind CSS"],

    features: [
      {
        title: "API-Driven Dashboard",
        description:
          "Fetches and displays post data from JSONPlaceholder, demonstrating API integration and dynamic data rendering.",
      },
      {
        title: "Interactive Search",
        description:
          "Allows users to search through posts by user and keyword to find relevant content.",
      },
      {
        title: "Custom Search Panel",
        description:
          "Provides a dedicated search panel that can be opened using the interface button or a keyboard shortcut.",
      },
      {
        title: "Light and Dark Modes",
        description:
          "Includes a theme toggle that lets users switch between light and dark appearances.",
      },
      {
        title: "Responsive Layout",
        description:
          "Adapts the dashboard interface to desktop and mobile screen sizes.",
      },
      {
        title: "Reusable Components",
        description:
          "Uses reusable React components to keep the interface organized and maintainable.",
      },
    ],

    keyHighlights: [
      "API integration with JSONPlaceholder",
      "Search by user and keyword",
      "Custom search panel with keyboard shortcut support",
      "Light and dark mode switching",
      "Responsive dashboard interface",
      "Reusable React component architecture",
    ],

    challenges: [
      {
        problem:
          "Implementing a custom search panel that opens through both a UI button and a keyboard shortcut without disrupting the user experience.",
        solution:
          "Managed the panel's visibility through React state and implemented keyboard event listeners with proper cleanup to provide smooth and responsive interactions.",
      },
    ],

    blocks: [],
  },
  {
    title: "Glozin",
    order: 9,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Client Side E-Commerce",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-06-17"),
    links: {
      liveDemo: "https://glozin-store.vercel.app/",
      sourceCode: "https://github.com/aehamdy/glozin",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#CDF97E",
      background: "#F9FFED",
      primaryForeground: "#263414",
      secondaryForeground: "#65734C",
      contrastForeground: "#263414",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564429/glozin.webp",
      publicId: "personal-portfolio/projects/glozin/glozin",
      alt: "Glozin e-commerce storefront showcasing its shopping interface",
      width: 1200,
      height: 860,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564429/glozin.webp",
        publicId: "personal-portfolio/projects/glozin/glozin",
        alt: "Glozin online store interface",
        width: 1200,
        height: 860,
      },
    ],

    slug: "glozin",

    summary:
      "A responsive client-side e-commerce application featuring dynamic cart and wishlist management, live product search, and smooth animations.",

    overview:
      "Glozin is a client-side e-commerce application built with React, Tailwind CSS, and Framer Motion. It provides an interactive shopping experience with product search and filtering, dynamic cart and wishlist management, discount functionality, and a product reviews interface. The application focuses on responsive storefront layouts, reusable UI components, and smooth animations to create an engaging shopping experience.",

    tags: [
      "E-Commerce",
      "Online Store",
      "Shopping Experience",
      "Frontend Development",
    ],

    technologies: [
      "React",
      "Context API",
      "React Router",
      "Tailwind CSS",
      "Framer Motion",
    ],

    features: [
      {
        title: "Shopping Cart Management",
        description:
          "Dynamic cart functionality that allows users to manage products selected for purchase through a client-side shopping experience.",
      },
      {
        title: "Wishlist Management",
        description:
          "Allows users to manage products they want to save and revisit while browsing the storefront.",
      },
      {
        title: "Live Product Search",
        description:
          "Provides an interactive search experience to help users find products while exploring the store.",
      },
      {
        title: "Product Filtering",
        description:
          "Client-side filtering functionality that helps users narrow down available products.",
      },
      {
        title: "Discount System",
        description:
          "Discount functionality integrated into the shopping experience.",
      },
      {
        title: "Product Reviews Interface",
        description:
          "A dedicated interface for presenting product reviews as part of the product browsing experience.",
      },
      {
        title: "Responsive Storefront",
        description:
          "Layouts built with Tailwind CSS to provide a consistent shopping experience across different screen sizes.",
      },
      {
        title: "Animated Interactions",
        description:
          "Framer Motion animations used to enhance interface transitions and create smoother interactions.",
      },
    ],

    keyHighlights: [
      "Interactive client-side e-commerce experience.",
      "Dynamic shopping cart and wishlist management.",
      "Live product search and client-side filtering.",
      "Discount functionality and product reviews interface.",
      "Smooth Framer Motion animations.",
      "Responsive storefront with reusable UI components.",
      "Context API for shared application state.",
    ],

    challenges: [
      {
        problem:
          "Building a responsive and interactive e-commerce experience with dynamic cart management, live search, and smooth animations.",

        solution:
          "Implemented Context API for cart and wishlist state management, built responsive storefront layouts using Tailwind CSS, integrated Framer Motion animations, and developed live search and client-side product filtering.",
      },
    ],

    blocks: [],
  },
  {
    title: "Gleamy Agency",
    order: 10,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Creative Agency Website",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-08-01"),
    links: {
      liveDemo: "https://gleamy-agency.vercel.app/",
      sourceCode: "https://github.com/aehamdy/gleamy-agency",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#AB4747",
      background: "#FFF5F3",
      primaryForeground: "#351919",
      secondaryForeground: "#795454",
      contrastForeground: "#FFFFFF",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564819/gleamy-agency.webp",
      publicId: "personal-portfolio/projects/gleamy-agency/gleamy-agency",
      alt: "Gleamy Agency website showcasing its agency interface and visual design",
      width: 1200,
      height: 860,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795564819/gleamy-agency.webp",
        publicId: "personal-portfolio/projects/gleamy-agency/gleamy-agency",
        alt: "Gleamy Agency website overview",
        width: 1200,
        height: 860,
      },
    ],

    slug: "gleamy-agency",

    summary:
      "A responsive multi-page agency website built with reusable layouts, dynamic navigation, and a scalable routing structure.",

    overview:
      "Gleamy Agency is a multi-page agency website built with React, React Router, and Tailwind CSS. The project focuses on creating a maintainable frontend structure through reusable page layouts and organized routing. It features dynamic active navigation links, responsive interfaces, smooth page navigation, and custom error handling to provide a consistent browsing experience across the website.",

    tags: [
      "Agency Website",
      "Multi-Page Application",
      "Responsive Design",
      "Frontend Architecture",
    ],

    technologies: ["React", "React Router DOM", "Tailwind CSS"],

    features: [
      {
        title: "Multi-Page Architecture",
        description:
          "Organized website structure with separate pages and a routing system for navigating between different sections.",
      },
      {
        title: "Dynamic Navigation",
        description:
          "Active navigation links that reflect the currently selected route and help users understand their location within the website.",
      },
      {
        title: "Reusable Page Layouts",
        description:
          "Shared layout components that maintain consistent page structures and reduce duplicated interface code.",
      },
      {
        title: "Responsive Interface",
        description:
          "Layouts designed to adapt to different screen sizes using Tailwind CSS.",
      },
      {
        title: "Custom Error Handling",
        description:
          "Custom error page handling to provide a more consistent experience when users encounter unavailable or invalid routes.",
      },
      {
        title: "Smooth Navigation Experience",
        description:
          "Organized route transitions and navigation behavior for moving between website pages.",
      },
      {
        title: "Agency Landing Sections",
        description:
          "Structured content sections designed to present the agency and its services through a dedicated website experience.",
      },
    ],

    keyHighlights: [
      "Reusable page layout architecture.",
      "Multi-page navigation with React Router DOM.",
      "Dynamic active navigation links.",
      "Responsive interfaces built with Tailwind CSS.",
      "Custom error handling and navigation flows.",
      "Component-driven and maintainable frontend structure.",
    ],

    challenges: [
      {
        problem:
          "Creating scalable navigation and reusable layouts while maintaining responsiveness and a consistent user experience.",

        solution:
          "Implemented React Router for route management and dynamic navigation, created reusable page layouts, built responsive interfaces with Tailwind CSS, and introduced custom error handling and redirection flows.",
      },
    ],

    blocks: [],
  },
  {
    title: "Sky Cast",
    order: 11,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Weather Application",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-07-01"),
    links: {
      liveDemo: "https://sky-cast-wine.vercel.app/",
      sourceCode: "https://github.com/aehamdy/SkyCast",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#7C7CB7",
      background: "#F5F5FF",
      primaryForeground: "#20203F",
      secondaryForeground: "#5C5C7E",
      contrastForeground: "#17172F",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795565126/skycast.webp",
      publicId: "personal-portfolio/projects/sky-cast/skycast",
      alt: "Sky Cast weather forecasting application interface",
      width: 1200,
      height: 860,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795565126/skycast.webp",
        publicId: "personal-portfolio/projects/sky-cast/skycast",
        alt: "Sky Cast interface displaying weather information and forecasts",
        width: 1200,
        height: 860,
      },
    ],

    slug: "skycast",

    summary:
      "A weather forecasting application that provides real-time weather information and detailed forecasts through city-based search.",

    overview:
      "Sky Cast is a weather forecasting application built with React and Tailwind CSS. It retrieves weather information through an external Weather API and presents it through an interactive, responsive interface. Users can search for cities to access current weather conditions and detailed forecasts. The project focuses on API integration, dynamic data handling, and organizing weather information into a clean and accessible user experience.",

    tags: [
      "Weather Application",
      "API Integration",
      "Real-Time Data",
      "Search Functionality",
    ],

    technologies: ["React", "Tailwind CSS", "Weather API"],

    features: [
      {
        title: "Real-Time Weather Data",
        description:
          "Retrieves current weather information from an external weather API and displays the results in the application.",
      },
      {
        title: "City-Based Weather Search",
        description:
          "Allows users to search for cities and retrieve weather information for their selected locations.",
      },
      {
        title: "Detailed Weather Forecasts",
        description:
          "Presents weather forecast information to help users explore upcoming weather conditions.",
      },
      {
        title: "Dynamic API Integration",
        description:
          "Handles external API responses and dynamically renders the retrieved weather information.",
      },
      {
        title: "Responsive Interface",
        description:
          "Uses Tailwind CSS to create layouts that adapt to different screen sizes and devices.",
      },
      {
        title: "Interactive Weather Experience",
        description:
          "Combines city search and dynamically updated weather information into an interactive browsing experience.",
      },
    ],

    keyHighlights: [
      "Integrated an external Weather API for real-time weather information.",
      "City-based search for retrieving location-specific weather data.",
      "Detailed weather forecast presentation.",
      "Dynamic API response handling and data rendering.",
      "Responsive interface built with React and Tailwind CSS.",
      "Clean and user-friendly weather information layouts.",
    ],

    challenges: [
      {
        problem:
          "Handling API responses efficiently while displaying large amounts of weather information in a clean and responsive interface.",

        solution:
          "Implemented API data handling to retrieve and process weather information, organized the returned data into clear interface sections, and built responsive components to present the information across different screen sizes.",
      },
    ],

    blocks: [],
  },
  {
    title: "GymTeam",
    order: 12,
    isFeatured: false,
    status: "published",
    isCompleted: true,
    type: "Fitness Landing Page",
    role: "Frontend Developer",
    duration: null,
    publishedAt: new Date("2025-06-15"),
    links: {
      liveDemo: "https://gymteam-landingpage.vercel.app/",
      sourceCode: "https://github.com/aehamdy/gymteam_landingpage",
      design: null,
      other: null,
    },
    colorTheme: {
      accent: "#3D3D3D",
      background: "#F4F4F2",
      primaryForeground: "#171717",
      secondaryForeground: "#626262",
      contrastForeground: "#FFFFFF",
    },
    collaborators: [],

    thumbnail: {
      url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795565440/gymteam.webp",
      publicId: "personal-portfolio/projects/gym-team/gymteam",
      alt: "GymTeam fitness landing page featuring its modern visual layout",
      width: 1200,
      height: 860,
    },
    gallery: [
      {
        url: "https://res.cloudinary.com/vjjr8acm/image/upload/v1795565440/gymteam.webp",
        publicId: "personal-portfolio/projects/gym-team/gymteam",
        alt: "GymTeam fitness landing page featuring its modern visual layout",
        width: 1200,
        height: 860,
      },
    ],

    slug: "gym-team",

    summary:
      "A responsive gym landing page built with React and Tailwind CSS, featuring modern sections and layouts designed to deliver a smooth browsing experience across devices.",

    overview: `
GymTeam is a fitness landing page developed with React and Tailwind CSS. It focuses on presenting a modern interface through structured landing page sections and responsive layouts.

The project demonstrates component-based frontend development, reusable UI sections, and responsive styling techniques to create a consistent browsing experience across different screen sizes.
  `.trim(),

    tags: [
      "Landing Page",
      "Fitness Website",
      "Responsive Design",
      "Frontend Development",
    ],

    technologies: ["React", "Tailwind CSS"],

    features: [
      {
        title: "Responsive Landing Page",
        description:
          "A mobile-first layout that adapts to different screen sizes and provides a consistent experience across devices.",
      },
      {
        title: "Modern UI Sections",
        description:
          "Structured landing page sections designed to present the fitness website's content through a clean and modern interface.",
      },
      {
        title: "Reusable Components",
        description:
          "Reusable UI sections and components that help maintain a consistent design and organized codebase.",
      },
      {
        title: "Responsive Styling",
        description:
          "Tailwind CSS utility classes and responsive styling techniques for flexible layouts across screen sizes.",
      },
    ],

    keyHighlights: [
      "Responsive-first implementation",
      "Reusable landing page sections",
      "Clean component structure",
      "Maintainable Tailwind CSS styling",
      "Performance-conscious frontend implementation",
    ],

    challenges: [
      {
        problem:
          "Creating a consistent and visually appealing landing page while maintaining responsive layouts and a clean, maintainable code structure.",

        solution:
          "Used Tailwind CSS responsive utilities and reusable React components to organize the page layout, adapt sections to different screen sizes, and keep the implementation maintainable.",
      },
    ],

    blocks: [],
  },
];

// Validate and seed

async function seedProjects() {
  // Validate all seed data before connecting to the database.
  const seedProjectSchema = createProjectSchema.extend({
    slug: projectSchema.shape.slug,
  });

  const validatedProjects = z.array(seedProjectSchema).parse(mockProjects);

  // Import server-only modules after validating the seed data.
  const [{ connectToDatabase }, { default: ProjectModel }, mongoose] =
    await Promise.all([
      import("@/lib/db/connection"),
      import("@/features/projects/server/project.model"),
      import("mongoose"),
    ]);

  try {
    await connectToDatabase();

    const operations = validatedProjects.map((project) => ({
      updateOne: {
        filter: { slug: project.slug },
        update: {
          $set: project,
        },
        upsert: true,
      },
    }));

    const result = await ProjectModel.bulkWrite(operations);

    console.log("\nProjects seeded successfully!");
    console.log("-----------------------------");
    console.log(`Projects provided: ${validatedProjects.length}`);
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Modified: ${result.modifiedCount}`);
    console.log(`Matched: ${result.matchedCount}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedProjects().catch((error) => {
  console.error("Failed to seed projects:", error);
  process.exitCode = 1;
});

seedProjects().catch((error) => {
  console.error("Failed to seed projects:", error);
  process.exitCode = 1;
});
