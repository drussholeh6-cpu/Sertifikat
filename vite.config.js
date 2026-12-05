import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' supaya bisa di-hosting di mana saja, termasuk subfolder
export default defineConfig({ base: './', plugins: [react()] });
