import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import netlify from '@astrojs/netlify';

const isNetlify = process.env.NETLIFY === 'true';

export default defineConfig({
    output: 'server',
    adapter: isNetlify
        ? netlify()
        : node({ mode: 'standalone' })
});