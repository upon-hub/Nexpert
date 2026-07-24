import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'import.meta.env.VITE_API_URL': JSON.stringify(
          env.VITE_API_URL || (mode === 'production' ? '/api' : 'http://localhost:3001/api')
        ),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        // Split heavy third-party libs and big static datasets into their own
        // chunks so they cache independently and don't bloat the entry bundle.
        // Combined with React.lazy() at the route level (see App.tsx), the
        // initial download for first paint stays well under the 500 kB warning.
        rollupOptions: {
          output: {
            manualChunks: {
              'vendor-react': ['react', 'react-dom'],
              'vendor-charts': ['recharts'],
              'vendor-icons': ['lucide-react'],
              'data-tahatu': ['./data/assessments/tahatu-framework.ts'],
              'data-schools': ['./services/schoolData.ts'],
            },
          },
        },
      },
    };
});
