export interface ParentPlanInput {
  previous: string | null;
  next: string | null;
  structural: string | null;
  sameNote: boolean;
  dependencies: readonly string[];
  known: ReadonlySet<string>;
}

export interface ParentPlan {
  dependencies: string[];
  move: 'none' | 'detach' | 'nest';
}

export function planParentChange(input: ParentPlanInput): ParentPlan {
  const { previous, next, structural, sameNote, known } = input;
  const dependencies = [...input.dependencies];
  if (previous === next) return { dependencies, move: 'none' };
  const remaining = dependencies.filter(id => id !== previous);
  const otherEligible = remaining.some(id => known.has(id));
  if (!next) {
    if (otherEligible) throw new Error('Cannot detach while another synced dependency would become the parent');
    return { dependencies: remaining, move: structural ? 'detach' : 'none' };
  }
  if (!known.has(next)) throw new Error('Cannot reparent to an unresolved synced task');
  if (!sameNote || (previous !== null && dependencies.includes(previous)) || otherEligible) {
    return {
      dependencies: [next, ...remaining.filter(id => id !== next)],
      move: structural ? 'detach' : 'none',
    };
  }
  return { dependencies: remaining, move: 'nest' };
}
