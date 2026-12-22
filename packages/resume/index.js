export const profile = {
  name: 'Matt Whitaker',
  jobtitle: 'Senior Full-stack Engineer',
  tagline:
    'Frontend-focused engineer with over a decade building UIs and full-stack delivery across the services behind them.',
  summary:
    'Full-stack engineer with over a decade of experience building enterprise B2B SaaS products. Pairs React frontends with backend services in Java (Spring Boot), Node.js, and Python. Experienced in cloud-native microservice architecture, primarily on AWS. Seasoned mentor with a track record of growing teammates.',
  location: 'North Bend, WA',
  website: 'mattwhitaker.name',
  email: 'hire@mattwhitaker.name',
  linkedin: 'linkedin.com/in/whitakermatt',
};

export const headings = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  tech: 'Technical Proficiencies',
  expertise: 'Other Expertise',
};

export const experience = [
  {
    id: 'cb_mus',
    kind: 'break',
    name: 'Career Break',
    title: 'Music, production, and agentic tooling',
    start: 'Sep 2025',
    end: 'Current',
    summary:
      'Developed songwriting, recording, and production skills. Stayed technically current building an agentic workflow with Claude Code and GitHub. Took on editing a podcast, adapting music production learnings.',
    skills: ['Claude Code', 'React', 'TanStack', 'Vite', 'Astro', 'Tailwind', 'GarageBand'],
    highlights: [
      'Set out to make one song end to end and publish it. Wrote, recorded, and produced it with my own voice, and released it as The Emwhit Project.',
      'Learned music production from a standing start: GarageBand, enough music theory to be dangerous, and how to produce a vocal. AI was the sounding board for most of it.',
      'Built and launched emwhitproject.com, the project\'s own site.',
      'Rebooted BrewDocs, my brewing documentation app, as a React and TanStack Router app on Vite, and ran the work through an agentic workflow with Claude Code and GitHub.',
      'Took on editing a podcast, carrying the recording and production skills across.',
    ],
  },
  {
    id: 'payi',
    kind: 'role',
    name: 'Ascerta (formerly Pay-i)',
    title: 'Senior Frontend Engineer',
    location: 'Bellevue, WA',
    start: 'Jan 2025',
    end: 'Aug 2025',
    summary:
      'Frontend engineering role at an early-stage AI observability startup, rapidly prototyping product interfaces and features for agentic workflow monitoring.',
    skills: ['React', 'TypeScript', 'Tailwind', 'GSAP', 'Highcharts'],
    highlights: [
      'Designed and built a custom multi-modal conversation renderer that parses complex agentic workflows into human-readable markdown, supporting Claude, ChatGPT, and Gemini across both human-to-model and model-to-model interactions.',
      "Took ownership of the company's web presence, designing and launching an animated parallax landing page with Tailwind and GSAP.",
      "Built and maintained several of the product's core analytics dashboards, turning high-volume data into interactive Highcharts visualizations with drill-down and filtering.",
    ],
  },
  {
    id: 'cb_break',
    kind: 'break',
    name: 'Career Break',
    title: 'A planned, life-first sabbatical',
    start: 'Jan 2024',
    end: 'Dec 2024',
    summary:
      'Planned sabbatical for rest, personal interests, and vocal training. Kept React and design skills current by building a personal project.',
    skills: ['Next.js', 'React', 'AI tooling'],
    highlights: [
      'The first prolonged break of my career, taken deliberately: a pause with life first and learning as one part of it, not the purpose.',
      'Started vocal training, picking up a thread from my academic years that had gone quiet after graduation.',
      'Took classes in personal finance and investing.',
      'Started BrewDocs, the brewing app I had been mulling for years as an engineer who brews. The first iteration was built on Next.js.',
      'Made AI tooling part of how I learn and how I build, from querying the moment I hit confusion in a class to supporting development patterns on the side project.',
    ],
  },
  {
    id: 'smar',
    kind: 'role',
    name: 'Smartsheet',
    title: 'Senior Software Engineer',
    location: 'Bellevue, WA',
    start: 'Nov 2018',
    end: 'Dec 2023',
    summary:
      'Full-stack role owning internal platforms and core services that powered company-wide initiatives, from React micro-frontends to Spring Boot microservices on AWS.',
    skills: ['React', 'Redux', 'TypeScript', 'Java / Spring Boot', 'AWS', 'MySQL', 'SAML', 'Accessibility'],
    highlights: [
      "Led a team of 3 building the frontend platform for Smartsheet's greenfield Admin Center, used by customer admins across all sales tiers. Architected a React and Redux micro-frontend extended by 4+ teams across 4 domain areas, and owned its supporting service layer: deployment, orchestration, authentication, and delegation.",
      'Designed and built core Java Spring Boot microservices owning user, organization, and enterprise data domains, consumed by other teams and selectively exposed as public APIs. Implemented event-driven processing with SQS/SNS, with consumers deployed independently of the APIs.',
      'Developed SAML-based auto-provisioning for enterprise customers with large, hierarchical organizations, automating federated account sync and sub-organization assignment, with admin UIs for customizing provisioning behavior.',
      'Resolved critical customer-impacting production issues, including a SAML login race condition in a legacy caching service, a report-generation memory failure at enterprise scale (memory footprint cut ~75%), and a UI event leak fixed through pooled event handling.',
      "Served as team subject-matter expert, mentoring peers, conducting technical interviews, and leading the team's rollout of company-wide accessibility and internationalization standards across new and legacy work.",
    ],
  },
  {
    id: 'sap',
    kind: 'role',
    name: 'SAP Concur',
    title: 'Software Engineer II',
    location: 'Bellevue, WA',
    start: 'Mar 2016',
    end: 'Nov 2018',
    summary:
      "Full-stack role building highly available communication services and driving the team's frontend efforts.",
    skills: ['React', 'Python / Flask', 'Node.js', 'Cassandra', 'DynamoDB'],
    highlights: [
      'Designed and built a standalone React widget for complex visual ad campaigns, embeddable anywhere in the product with minimal performance impact and backed by heavy automated regression testing.',
      "Built a greenfield Python advertising system to replace a Google Ads dependency, designed to scale to hundreds of requests per second, plus a React admin portal for marketing deployed into the company's micro-frontend framework.",
      'Developed multiple high-scale Node.js microservices for communication delivery across SMS, email, and in-product messaging.',
    ],
  },
  {
    id: 'appl',
    kind: 'role',
    name: 'Applause',
    title: 'Front-end Engineer',
    location: 'Bellevue, WA',
    start: 'Oct 2015',
    end: 'Feb 2016',
    summary:
      "Contributed to an AngularJS and D3.js analytics dashboard, focusing on updating the product with the company's modern design system.",
    skills: ['AngularJS', 'D3.js'],
    highlights: [],
  },
  {
    id: 'slal',
    kind: 'role',
    name: 'Slalom Consulting',
    title: 'Software Engineer',
    location: 'Seattle, WA',
    start: 'Jul 2013',
    end: 'Oct 2015',
    summary:
      'Consulting bench role working across multiple client engagements as a general engineer with a front-end focus.',
    skills: ['AngularJS', 'Bootstrap', 'JavaScript', 'Google Maps'],
    highlights: [
      'Contributed to several feature areas of Maestro, a large-scale AngularJS + Bootstrap application for Madison Performance Group, with a secondary focus on mentoring peers.',
      "Built a faceted search and discovery portal for American Homes 4 Rent, including Google Maps integration, contributing to product ideation alongside the client's design team.",
      'Built TV interface screens for Spectrum UI, a custom JavaScript framework for remote-navigable interfaces on set-top boxes, with additional work on improving test coverage.',
    ],
  },
  {
    id: 'uw',
    kind: 'role',
    name: 'University of Washington',
    title: 'Student Web Developer',
    location: 'Seattle, WA',
    start: 'Jan 2012',
    end: 'May 2012',
    summary:
      'Web developer for UWTV and the Department of Student Aid, maintaining a .NET web portal and building LAMP stack internal tools that replaced paper-based processes.',
    skills: ['.NET', 'LAMP', 'jQuery'],
    highlights: [],
  },
  {
    id: 'vous',
    kind: 'role',
    name: 'Vous Vitamin (formerly Vous)',
    title: 'Ruby on Rails Internship',
    location: 'Seattle, WA',
    start: 'Jun 2011',
    end: 'Sep 2011',
    summary:
      'Early-stage internship building out the core web product using Ruby on Rails and Bootstrap, implementing UIs per mockups and integrating with APIs.',
    skills: ['Ruby on Rails', 'Bootstrap'],
    highlights: [],
  },
];

export const education = [
  {
    school: 'University of Washington',
    degree: 'B.S. Informatics',
    location: 'Seattle, WA',
    year: '2013',
  },
];

export const tech = [
  'JavaScript',
  'TypeScript',
  'React',
  'Redux',
  'Tailwind',
  'Node.js',
  'Jest',
  'Cypress',
  'Storybook',
  'Python / Flask',
  'Java / Spring Boot',
  'MySQL',
  'AWS',
  'Kubernetes',
  'Claude Code',
];

export const expertise = [
  'Agile / Scrum',
  'CI/CD',
  'Figma',
  'Responsive Design',
  'Accessibility',
  'Web Performance',
  'Observability',
  'End-to-end Testing',
];

export default { profile, headings, experience, education, tech, expertise };
