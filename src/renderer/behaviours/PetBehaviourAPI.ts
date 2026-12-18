import type { BehaviourDefinition } from "./BehaviourTypes";
import type { BehaviourOrchestrator } from "./BehaviourOrchestrator";
import type { BehaviourRegistry } from "./BehaviourRegistry";

export interface PetBehaviourAPIDeps {
  orchestrator: BehaviourOrchestrator;
  registry: BehaviourRegistry;
}

export function createPetBehaviourAPI(deps: PetBehaviourAPIDeps) {
  return {
    play: (id: string) => deps.orchestrator.play(id),
    playDefinition: (def: BehaviourDefinition) =>
      deps.orchestrator.playDefinition(def),
    list: () => deps.registry.getIds(),

    search: (query: {
      category?: string;
      gait?: string;
      ending?: string;
      direction?: string;
    }) => {
      // Filter generated + curated by prefix/tags — simple substring match for now
      const all = deps.registry.getIds();
      return all.filter((id) => {
        if (query.category && !id.startsWith(query.category)) return false;
        if (query.gait && !id.includes(`/${query.gait}/`)) return false;
        if (query.ending && !id.endsWith(`/${query.ending}`)) return false;
        if (query.direction && !id.includes(`/${query.direction}/`))
          return false;
        return true;
      });
    },

    has: (id: string) => deps.registry.has(id),
  };
}
