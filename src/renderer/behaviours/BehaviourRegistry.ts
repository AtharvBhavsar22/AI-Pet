import type { BehaviourDefinition, BehaviourLibrary } from "./BehaviourTypes";

type Entry =
  | { kind: "ready"; definition: BehaviourDefinition }
  | { kind: "lazy"; build: () => BehaviourDefinition };

export class BehaviourRegistry {
  private entries = new Map<string, Entry>();
  private defaultBehaviour: string;
  private generatedParser: ((id: string) => BehaviourDefinition | null) | null =
    null;

  constructor(library: BehaviourLibrary) {
    for (const b of library.behaviours) {
      if (this.entries.has(b.id)) {
        throw new Error(`[BehaviourRegistry] Duplicate id: ${b.id}`);
      }
      this.entries.set(b.id, { kind: "ready", definition: b });
    }
    this.defaultBehaviour = library.defaultBehaviour;
    console.log(`[BehaviourRegistry] Loaded ${this.entries.size} behaviours.`);
  }

  register(behaviour: BehaviourDefinition): void {
    this.entries.set(behaviour.id, { kind: "ready", definition: behaviour });
  }

  registerLazy(id: string, build: () => BehaviourDefinition): void {
    this.entries.set(id, { kind: "lazy", build });
  }

  registerGenerated(parser: (id: string) => BehaviourDefinition | null): void {
    this.generatedParser = parser;
    console.log("[BehaviourRegistry] Generated parser registered.");
  }

  get(id: string): BehaviourDefinition | undefined {
    const e = this.entries.get(id);
    if (e) {
      if (e.kind === "ready") return e.definition;
      const def = e.build();
      this.entries.set(id, { kind: "ready", definition: def });
      return def;
    }
    return this.generatedParser?.(id) ?? undefined;
  }

  has(id: string): boolean {
    if (this.entries.has(id)) return true;
    return this.generatedParser ? this.generatedParser(id) !== null : false;
  }

  getDefaultId(): string {
    return this.defaultBehaviour;
  }

  getIds(): string[] {
    return Array.from(this.entries.keys());
  }
}
