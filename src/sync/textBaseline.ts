import type { CommonTask } from './types';
import type { TaskText } from './caldavText';

export function serverBaseline(task: CommonTask): CommonTask {
  return { ...task, ...task.caldavText };
}

export function restoreUnchangedVaultText(server: CommonTask, base: CommonTask): CommonTask {
  const previousServer = serverBaseline(base);
  return {
    ...server,
    title: server.title === previousServer.title ? base.title : server.title,
    body: server.body === previousServer.body ? base.body : server.body,
  };
}

export function withServerText(task: CommonTask, server?: TaskText): CommonTask {
  const result = { ...task };
  delete result.caldavText;
  if (server && (task.title !== server.title || task.body !== server.body)) {
    result.caldavText = { title: server.title, body: server.body };
  }
  return result;
}
