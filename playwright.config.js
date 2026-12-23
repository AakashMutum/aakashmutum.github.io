import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4293'
export default defineConfig({
  testDir: './tests',
  workers: 2,
  timeout: 45000,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    actionTimeout: 5000,
  },
  projects: [
    {name:'phone', use:{viewport:{width:369,height:720},isMobile:true,hasTouch:true}},
    {name:'desktop', use:{viewport:{width:1366,height:768}}},
    {name:'webkit', use:{browserName:'webkit',viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
  ],
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4293 --strictPort',
    url:baseURL,
  },
})
