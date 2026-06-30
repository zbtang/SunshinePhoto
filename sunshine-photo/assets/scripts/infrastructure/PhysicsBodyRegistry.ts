import { ClipEntity, PhotoEntity } from '../domain/PhotoState';

export type BodyKind = 'ground' | 'clip' | 'photo';

export interface BodyBinding {
  kind: BodyKind;
  photo?: PhotoEntity;
  clip?: ClipEntity;
}

export class PhysicsBodyRegistry {
  private readonly bindings = new Map<string, BodyBinding>();

  bind(nodeId: string, binding: BodyBinding): void {
    this.bindings.set(nodeId, binding);
  }

  get(nodeId: string): BodyBinding | undefined {
    return this.bindings.get(nodeId);
  }

  unbind(nodeId: string): void {
    this.bindings.delete(nodeId);
  }
}
