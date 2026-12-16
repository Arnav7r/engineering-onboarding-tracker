const t = (category, title) => ({ title, category });

const common = () => [
  t('access', 'Get company email and Slack access'),
  t('access', 'Get GitHub organisation access'),
  t('setup', 'Set up laptop and development tools'),
  t('codebase', 'Read the README and architecture docs'),
];

const templates = {
  backend: () => [
    ...common(),
    t('access', 'Get database and staging environment credentials'),
    t('setup', 'Run the API locally against a local database'),
    t('codebase', 'Walk through the core API services and data models'),
    t('codebase', 'Ship a first small backend fix'),
  ],
  frontend: () => [
    ...common(),
    t('access', 'Get design tool (Figma) access'),
    t('setup', 'Run the web app locally and install browser dev tools'),
    t('codebase', 'Walk through the component library and state management'),
    t('codebase', 'Ship a first small UI fix'),
  ],
  fullstack: () => [
    ...common(),
    t('access', 'Get database, staging and design tool access'),
    t('setup', 'Run the frontend and backend locally together'),
    t('codebase', 'Trace one feature from UI to database'),
    t('codebase', 'Ship a first small end-to-end change'),
  ],
  devops: () => [
    ...common(),
    t('access', 'Get cloud console and CI/CD access'),
    t('access', 'Get monitoring and on-call tool access'),
    t('setup', 'Install infrastructure tooling (Terraform, kubectl, Docker)'),
    t('codebase', 'Review the infrastructure repo and deployment pipelines'),
    t('codebase', 'Shadow a deployment and read the incident runbook'),
  ],
};

const getTemplateTasks = (role) => (templates[role] ? templates[role]() : []);

module.exports = { getTemplateTasks };
