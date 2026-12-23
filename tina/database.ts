import { createDatabase, createLocalDatabase } from '@tinacms/datalayer';
import { GitHubProvider } from 'tinacms-gitprovider-github';
import { Redis } from '@upstash/redis';
// upstash-redis-level es CommonJS: importarlo entero funciona tanto en ESM como en CJS
import * as upstashLevel from 'upstash-redis-level';
const { RedisLevel } = ((upstashLevel as { default?: typeof upstashLevel }).default ?? upstashLevel) as typeof upstashLevel;

// En local (TINA_PUBLIC_IS_LOCAL=true) todo se guarda en los archivos. En Vercel, el índice vive
// en Upstash Redis y cada cambio de Carolina se vuelve un commit en GitHub, que redespliega el sitio.
const isLocal = process.env.TINA_PUBLIC_IS_LOCAL === 'true';
const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main';

export default isLocal
  ? createLocalDatabase()
  : createDatabase({
      gitProvider: new GitHubProvider({
        owner: process.env.GITHUB_OWNER || process.env.VERCEL_GIT_REPO_OWNER || 'siempreotto',
        repo: process.env.GITHUB_REPO || process.env.VERCEL_GIT_REPO_SLUG || 'carolinaorozcoweddingplanner',
        token: process.env.GITHUB_PERSONAL_ACCESS_TOKEN as string,
        branch,
        commitMessage: 'Cambio desde /admin',
      }),
      databaseAdapter: new RedisLevel<string, Record<string, unknown>>({
        redis: new Redis({
          url: (process.env.KV_REST_API_URL as string) || 'http://localhost:8079',
          token: (process.env.KV_REST_API_TOKEN as string) || 'example_token',
        }),
        debug: process.env.DEBUG === 'true',
        namespace: branch,
      }),
    });
