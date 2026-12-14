import path from 'node:path';
import { config as base } from './wdio.conf.mts';

const abyss = process.env.FORK_TEST_SOURCE === 'abyss';
export const config: WebdriverIO.Config = {
  ...base,
  specs: ['./test/wdio/fork/forkRoundTrip.e2e.ts'],
  capabilities: [{
    browserName: 'obsidian',
    browserVersion: 'latest',
    'wdio:obsidianOptions': {
      installerVersion: 'latest',
      plugins: [
        path.resolve('test/wdio/vault/.obsidian/plugins/tasks-caldav-sync'),
        abyss ? { repo: 'flowing-abyss/obsidian-abyss-tasks', version: '2.4.0' } : { id: 'obsidian-tasks-plugin' },
      ],
      vault: path.resolve('test/wdio/vault'),
    },
  }],
};
