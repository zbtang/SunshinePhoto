/**
 * Minimal Cocos Creator type stubs for IDE / structural reference.
 * Full types are provided by the engine at build time.
 */
declare module 'cc' {
  export const _decorator: {
    ccclass: (name?: string) => ClassDecorator;
    property: (options?: unknown) => PropertyDecorator;
  };

  export class Component {
    node: Node;
    schedule(callback: () => void, interval?: number): void;
    scheduleOnce(callback: () => void, delay?: number): void;
    unschedule(callback: () => void): void;
    protected onLoad?(): void;
    protected start?(): void;
    protected onDestroy?(): void;
    protected update?(dt: number): void;
  }

  export class Node {
    name: string;
    position: Vec3;
    parent: Node | null;
    children: Node[];
    active: boolean;
    addComponent<T extends Component>(type: new () => T): T;
    getComponent<T extends Component>(type: new () => T): T | null;
    addChild(child: Node): void;
    removeFromParent(): void;
    destroy(): void;
    setPosition(x: number, y: number, z?: number): void;
    setScale(x: number, y?: number, z?: number): void;
    setRotationFromEuler(x: number, y: number, z: number): void;
  }

  export class Vec3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    static ZERO: Vec3;
  }

  export class Vec2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    static ZERO: Vec2;
    clone(): Vec2;
    subtract(other: Vec2): Vec2;
    multiplyScalar(s: number): Vec2;
    length(): number;
  }

  export class Size {
    width: number;
    height: number;
    constructor(width?: number, height?: number);
  }

  export class Color {
    static RED: Color;
    constructor(r?: number, g?: number, b?: number, a?: number);
  }

  export class Sprite extends Component {
    spriteFrame: SpriteFrame | null;
  }

  export class SpriteFrame {}

  export class Label extends Component {
    string: string;
    fontSize: number;
    color: Color;
  }

  export class Button extends Component {
    node: Node;
  }

  export class UITransform extends Component {
    setContentSize(w: number, h: number): void;
    contentSize: Size;
  }

  export class UIOpacity extends Component {
    opacity: number;
  }

  export class AudioSource extends Component {
    clip: AudioClip | null;
    volume: number;
    loop: boolean;
    play(): void;
    stop(): void;
    pause(): void;
  }

  export class AudioClip {}

  export class RigidBody2D extends Component {
    type: ERigidBody2DType;
    fixedRotation: boolean;
    linearVelocity: Vec2;
    readonly body: unknown;
    applyForceToCenter(force: Vec2, wake?: boolean): void;
    applyLinearImpulse(impulse: Vec2, point: Vec2, wake?: boolean): void;
    getWorldCenter(): Vec2;
    readonly node: Node;
  }

  export enum ERigidBody2DType {
    Static = 0,
    Dynamic = 1,
    Kinematic = 2,
  }

  export class BoxCollider2D extends Component {
    size: Size;
    offset: Vec2;
    group: number;
    sensor: boolean;
    density: number;
    friction: number;
    apply(): void;
    on(type: string, callback: (...args: unknown[]) => void, target?: unknown): void;
    off(type: string, callback: (...args: unknown[]) => void, target?: unknown): void;
  }

  export class DistanceJoint2D extends Component {
    connectedBody: RigidBody2D | null;
    anchor: Vec2;
    connectedAnchor: Vec2;
    maxLength: number;
    autoCalcDistance: boolean;
  }

  export class HingeJoint2D extends Component {
    connectedBody: RigidBody2D | null;
    anchor: Vec2;
    connectedAnchor: Vec2;
  }

  export enum Contact2DType {
    BEGIN_CONTACT = 'begin-contact',
    END_CONTACT = 'end-contact',
  }

  export interface IPhysics2DContact {
    colliderA: BoxCollider2D;
    colliderB: BoxCollider2D;
  }

  export class PhysicsSystem2D {
    static readonly instance: PhysicsSystem2D;
    enable: boolean;
    readonly physicsWorld: unknown;
  }

  export class tween {
    static target(target: object): Tween;
  }

  export interface Tween {
    to(duration: number, props: Record<string, unknown>): Tween;
    by(duration: number, props: Record<string, unknown>): Tween;
    repeatForever(): Tween;
    start(): Tween;
    stop(): Tween;
  }

  export class resources {
    static load<T>(path: string, type: new () => T, callback: (err: Error | null, asset: T) => void): void;
    static load<T>(path: string, callback: (err: Error | null, asset: T) => void): void;
  }

  export class sys {
    static localStorage: Storage;
  }

  export class director {
    static getScene(): Node | null;
  }

  export class Canvas extends Component {}

  export class ParticleSystem2D extends Component {
    duration: number;
    autoRemoveOnFinish: boolean;
  }

  export class Tween {
    static stopAllByTarget(target: object): void;
  }
}
