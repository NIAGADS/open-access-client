# NIAGADS GenomicsDB

A comprehensive genomics data portal for Alzheimer's disease research, built with Next.js and pure CSS.

> NOTE: Not a stand-alone microservice

## Features

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Pure CSS** - Custom design system with CSS variables
- **Lucide React** - Icon library (only external dependency)
- **@niagads/table**
- **@niagads/ui**

## Next.js Local Environment

Copy `sample.env.local` to `.env.local`

```cp sample.env.local .env.local```

and edit as necessary for your environment:

- **NEXT_PUBLIC_HOST_URL**: the "public" url on the host (in development, that is likely `http://localhost:3000`)
- **INTERNAL_CACHE_DB_URL**: the url for the KeyDB datastore (in development, that is likely `http://localhost:6379`) - **deprectate**
- **INTERNAL_BACKEND_SERVICE_URL**: the url for the backend service (in development, that is likely `http://localhost:8005`)
- **CACHEDB_TTL**: time to life for caching; see `cache.ts` for allowable values - **deprecated**

There is likely no need to change the following:

- **NEXT_PUBLIC_API_URL**: for generating links to calls to fetch additional data from the public API
- **NEXT_PUBLIC_ISSUE_TRACKER**: for informative error messages

## Backend Service

The GenomicsDB backend service is an independent application.  If you are a backend developer then follow project instructions to deploy the `genomicsdb-api` service on port `8005` for consistency with the production environment.

If you are a front-end developer, you can tunnel the current production version of the service from the production web server.  Instruction are found on a snippet in the lab slack channel.  If you need a development version of the service, speak with backend developers to arrange.

## Development Deployment

To deploy, without linking hot reloads to the `packages` (e.g. `@niagads/ui`, `@niagads/table` etc), you can just deploy as a standard next.js app in the application director (`/apps/genomicsdb`)

```bash
npm run dev
```

To link hot reloads to the `packages`, first make sure you are in the project (mono-repo) root, and then run:

```bash
npm run genomicsdb
```

There is troubleshooting information for `nx` in the mono-repo README.

## Docker Deployment

See the shared [Docker deployment guide](../../DOCKER_DEPLOYMENT.md) for configuration, builds, and deployment. The Compose service name is `genomicsdb`.
