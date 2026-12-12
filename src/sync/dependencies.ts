/** Canonical dependency set; preserve first occurrence order in authoring. */
export function uniqueDependencies(ids: readonly string[], self: string, known: ReadonlySet<string>): string[] {
  return [...new Set(ids.filter(id => id && id !== self && known.has(id)))];
}
export function dependencySetsEqual(a?: readonly string[], b?: readonly string[]): boolean {
  const x = [...new Set(a ?? [])].sort(), y = [...new Set(b ?? [])].sort();
  return x.length === y.length && x.every((id,i)=>id===y[i]);
}
/** Refuse a cycle rather than exporting an impossible blocking graph. */
export function assertAcyclicDependencies(graph: ReadonlyMap<string, readonly string[]>): void {
  const active = new Set<string>(), done = new Set<string>();
  const visit = (id: string): void => {
    if (active.has(id)) throw new Error('Cyclic synced dependency: ' + id);
    if (done.has(id)) return;
    active.add(id);
    for (const dep of graph.get(id) ?? []) if (graph.has(dep)) visit(dep);
    active.delete(id);
    done.add(id);
  };
  for (const id of graph.keys()) visit(id);
}
/** Keep unresolved/local prerequisites. A cross-note PARENT requires an authored
 * dependency, so it remains first under the existing ID-only hierarchy convention. */
export function mergeAuthoredDependencies(local: readonly string[], incoming: readonly string[], known: ReadonlySet<string>, parent: string | null, needsParentToken: boolean): string[] {
  const result = [...new Set([...incoming.filter(id => known.has(id)), ...local.filter(id => !known.has(id))])];
  if (parent && (needsParentToken || result.some(id=>known.has(id)))) return [parent,...result.filter(id=>id!==parent)];
  return result;
}
