import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        inertia(),
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ]),
    server: {
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
    lint: {
        ignorePatterns: [
            'vendor/**',
            'node_modules/**',
            'public/**',
            'bootstrap/ssr/**',
            'tailwind.config.js',
            'resources/js/actions/**',
            'resources/js/components/ui/*',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
        },
        overrides: [
            {
                // shadcn/ui is for the admin panel only (docs/DESIGN.md 3.4):
                // the public site and user pages use components/site.
                files: [
                    'resources/js/pages/public/**',
                    'resources/js/pages/account/**',
                    'resources/js/pages/auth/**',
                    'resources/js/pages/alumni/**',
                    'resources/js/components/site/**',
                    'resources/js/components/profile/**',
                    'resources/js/components/alumni/**',
                    'resources/js/components/community/**',
                    'resources/js/components/rich-text-editor.tsx',
                    'resources/js/layouts/site-*.tsx',
                    'resources/js/layouts/settings-layout.tsx',
                    'resources/js/layouts/auth-layout.tsx',
                ],
                rules: {
                    'no-restricted-imports': [
                        'error',
                        {
                            patterns: [
                                {
                                    group: [
                                        '@/components/ui',
                                        '@/components/ui/*',
                                        '@/components/admin',
                                        '@/components/admin/*',
                                        '**/components/ui/*',
                                        '**/components/admin/*',
                                    ],
                                    message:
                                        'shadcn/ui and admin components are admin-only; use @/components/site instead.',
                                },
                            ],
                        },
                    ],
                },
            },
        ],
    },
    fmt: {
        printWidth: 80,
        tabWidth: 4,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        ignorePatterns: [
            'docs/**',
            'CLAUDE.md',
            '.github/**',
            'composer.json',
            'resources/js/components/ui/*',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
