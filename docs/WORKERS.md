# Public website deployment
Run npm ci and npm run build:workers on Node 24. Only dist is served. The homepage, services, products and contact pages use static files and browser preferences. Laravel, accounts, database workflows and queues require separate hosting. The contact form prepares a draft locally.

For a first local deployment, sign in with npx wrangler@4 login and run npm run deploy:workers. Check the returned workers.dev address, all four routes, languages, video playback and enquiry links. Optional public build variables are VITE_PUBLIC_EMAIL, VITE_PUBLIC_WHATSAPP and VITE_PUBLIC_MEETING_URL. Supply them in the shell or as GitHub Actions repository variables. No .env file is loaded.

For GitHub Actions, configure repository secrets CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN with Workers deployment access for the target account. Pull requests run website checks and build without deployment. Pushes to main and manual runs from main deploy after checks and build. Missing secrets fail with an explicit configuration message. WORKERS_AUTO_DEPLOY is no longer used. To pause publishing, disable the Public website workflow in Actions. Avoid enabling another build integration simultaneously. To restore an earlier release, use Workers > lynclave > Deployments in Cloudflare, choose the last known working version, and select Rollback. Revert the corresponding Git commit before the next push to main.

## Public enquiry and education
The public build now serves /education alongside the four existing routes. The approved default contact channels are lynclavepg@gmail.com and WhatsApp 60164269621. Build variables can override these public values. The guided questionnaire keeps answers in page memory and generates an editable brief. The visitor must send the draft through their chosen contact application. No enquiry is submitted to the Worker or stored in a database. A copy fallback supports clients without a configured mail handler.

The workflow runs npm run test:workers after the production build. It checks the draft content and destination, multilingual navigation at phone widths, education app links and service availability before deploying.
