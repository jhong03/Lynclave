# Public website deployment
Run npm ci and npm run build:workers on Node 24. Only dist is served. The homepage, services, products and contact pages use static files and browser preferences. Laravel, accounts, database workflows and queues require separate hosting. The contact form prepares a draft locally.

For a first local deployment, sign in with npx wrangler@4 login and run npm run deploy:workers. Check the returned workers.dev address, all four routes, languages, video playback and enquiry links. Optional public build variables are VITE_PUBLIC_EMAIL, VITE_PUBLIC_WHATSAPP and VITE_PUBLIC_MEETING_URL. Supply them in the shell or as GitHub Actions repository variables. No .env file is loaded.

For GitHub Actions, configure repository secrets CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN with Workers deployment access for the target account. Run Public website manually from main for an initial deployment. After verification set the repository variable WORKERS_AUTO_DEPLOY to true. Pushes to main then deploy after the website checks and build. Remove the variable to pause deployments. Avoid enabling another build integration simultaneously.
