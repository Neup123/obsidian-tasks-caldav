import path from 'node:path';
import { config as base } from './wdio.conf.mts';
const vault = path.resolve('demo-vault/CalDAV Demo Vault');
export const config: WebdriverIO.Config = {
  ...base,
  specs: ['./test/wdio/demo/demoVault.e2e.ts'],
  capabilities: [{
    browserName: 'obsidian',
    browserVersion: '1.15.1',
    'wdio:obsidianOptions': {
      installerVersion: '1.15.1',
      plugins: [
        path.join(vault,'.obsidian/plugins/tasks-caldav-sync'),
        path.join(vault,'.obsidian/plugins/abyss-tasks'),
      ],
      vault,
    },
  }],
};
