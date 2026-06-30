import {
  BoxCollider2D,
  Button,
  Color,
  Contact2DType,
  DistanceJoint2D,
  ERigidBody2DType,
  HingeJoint2D,
  IPhysics2DContact,
  Label,
  Node,
  PhysicsSystem2D,
  RigidBody2D,
  Size,
  Sprite,
  UITransform,
  Vec2,
  tween,
  UIOpacity,
} from 'cc';
import { GameSessionService } from '../application/GameSessionService';
import { SceneRouter } from '../application/SceneRouter';
import { GameConfig, meterToPix, pixToMeter } from '../domain/GameConfig';
import { calcImpulse } from '../domain/ImpulseCalculator';
import { ClipEntity, PhotoEntity, PhotoState } from '../domain/PhotoState';
import { VerletRope } from '../domain/verlet/VerletRope';
import { BodyBinding, PhysicsBodyRegistry } from '../infrastructure/PhysicsBodyRegistry';
import {
  createSpriteNode,
  designToWorld,
  loadSpriteFrame,
} from '../infrastructure/ResourceLoader';
import {
  RopeRenderer,
  createLabel,
  formatTimeLeft,
  runShakeAnimation,
} from './components/UiHelpers';

interface PhotoView {
  entity: PhotoEntity;
  node: Node;
  body: RigidBody2D;
  drying: boolean;
}

interface ClipView {
  entity: ClipEntity;
  node: Node;
  body: RigidBody2D;
  hingeJoint?: HingeJoint2D;
}

interface RopeLink {
  joint: DistanceJoint2D;
  verlet: VerletRope;
  renderer: RopeRenderer;
  bodyA: RigidBody2D;
  bodyB: RigidBody2D;
}

export class GameScreen {
  readonly root = new Node('GameScreen');

  private readonly registry = new PhysicsBodyRegistry();
  private readonly photos = new Map<string, PhotoView>();
  private readonly clips: ClipView[] = [];
  private readonly ropes: RopeLink[] = [];

  private groundNode!: Node;
  private scoreLabel!: Label;
  private timeLabel!: Label;
  private floatingPhotoId: string | null = null;

  private photoSpawnTimer = 0;
  private countdownTimer = 0;
  private destroyed = false;

  constructor(
    private readonly session: GameSessionService,
    private readonly router: SceneRouter,
    private readonly schedule: (cb: () => void, interval: number) => void,
    private readonly unschedule: (cb: () => void) => void,
  ) {}

  async mount(parent: Node): Promise<void> {
    this.destroyed = false;
    parent.addChild(this.root);
    PhysicsSystem2D.instance.enable = true;

    await createSpriteNode('Bg', 'textures/bg_sunday', this.root).then((n) => n.setPosition(0, 0));

    const windmill = await createSpriteNode('Windmill', 'textures/fengche', this.root);
    const wmPos = designToWorld(66, 144);
    windmill.setPosition(wmPos.x, wmPos.y);
    tween(windmill).by(3, { eulerAngles: { z: -360 } }).repeatForever().start();

    await this.createDandelions();
    await this.createScoreBoard();
    this.timeLabel = createLabel(this.root, formatTimeLeft(GameConfig.COUNT_DOWN_TIME), 120, 440, 20, Color.WHITE);

    this.groundNode = new Node('Ground');
    this.root.addChild(this.groundNode);
    this.registry.bind(this.groundNode.uuid, { kind: 'ground' });

    await this.createClipsAndRopes();
    this.spawnPhoto(true);

    this.countdownTimer = GameConfig.COUNT_DOWN_TIME;
    this.schedule(this.onCountdownTick, 1);
  }

  unmount(): void {
    this.destroyed = true;
    this.unschedule(this.onCountdownTick);
    for (const rope of this.ropes) rope.renderer.destroy();
    this.ropes.length = 0;
    this.photos.clear();
    this.clips.length = 0;
    this.root.removeFromParent();
    this.root.destroy();
  }

  update(dt: number): void {
    if (this.destroyed) return;

    this.photoSpawnTimer += dt;
    if (this.photoSpawnTimer >= GameConfig.PHOTO_CREATE_INTERVAL) {
      this.photoSpawnTimer = 0;
      void this.spawnPhoto(false);
    }

    for (const [, view] of this.photos) {
      if (view.entity.state === PhotoState.Floating) {
        const mass = 1;
        view.body.applyForceToCenter(new Vec2(0, GameConfig.FLOATING_FORCE * mass), true);
      }
      this.syncBodyToNode(view.body, view.node);
    }

    for (const clip of this.clips) {
      this.syncBodyToNode(clip.body, clip.node);
    }

    for (const rope of this.ropes) {
      const anchorA = this.getAnchorPix(rope.bodyA, rope.joint.anchor);
      const anchorB = this.getAnchorPix(rope.bodyB, rope.joint.connectedAnchor);
      rope.verlet.update(anchorA, anchorB, dt);
      rope.renderer.render(rope.verlet.getSegmentTransforms());
    }
  }

  private onCountdownTick = (): void => {
    this.countdownTimer -= 1;
    this.timeLabel.string = formatTimeLeft(this.countdownTimer);
    if (this.countdownTimer < 0) {
      this.session.onSessionEnd();
      this.router.goToGameOver(this.session.scoreManager.sessionBasked);
    }
  };

  private async createScoreBoard(): Promise<void> {
    const board = await createSpriteNode('ScoreBoard', 'textures/score', this.root);
    const pos = designToWorld(507, 430);
    board.setPosition(pos.x, pos.y);
    board.setScale(0.8, 0.8);
    tween(board)
      .by(1.2, { position: { x: 40, y: 0, z: 0 } })
      .by(1.2, { position: { x: -40, y: 0, z: 0 } })
      .union()
      .repeatForever()
      .start();
    this.scoreLabel = createLabel(board, '0', 95, 24, 20, Color.RED);
  }

  private async createDandelions(): Promise<void> {
    const configs = [
      { x: 275, y: 0, scale: 0.6 },
      { x: 80, y: 0, scale: 0.9 },
      { x: 700, y: 0, scale: 0.8 },
    ];
    for (const cfg of configs) {
      const node = await createSpriteNode('Dandelion', 'textures/pugongying1', this.root);
      const pos = designToWorld(cfg.x, cfg.y);
      node.setPosition(pos.x, pos.y);
      node.setScale(cfg.scale, cfg.scale);
      node.addComponent(Button);
      node.on(Button.EventType.CLICK, () => this.onDandelionClick(node), this);
    }
  }

  private onDandelionClick(node: Node): void {
    runShakeAnimation(node);
    if (!this.floatingPhotoId) return;
    const view = this.photos.get(this.floatingPhotoId);
    if (!view) return;

    const source = this.designPosFromNode(node);
    const target = this.designPosFromNode(view.node);
    const impulse = calcImpulse(
      { x: pixToMeter(source.x), y: pixToMeter(source.y) },
      { x: pixToMeter(target.x), y: pixToMeter(target.y) },
    );
    view.body.applyLinearImpulse(
      new Vec2(impulse.x, impulse.y),
      view.body.getWorldCenter(),
      true,
    );
    this.floatingPhotoId = view.entity.id;
  }

  private async createClipsAndRopes(): Promise<void> {
    this.createEdgeCollider();

    const clipXs = [0.2, 0.5, 0.8].map((r) => r * GameConfig.DESIGN_WIDTH);
    const clipBodies: RigidBody2D[] = [];

    for (let i = 0; i < clipXs.length; i++) {
      const clipNode = await createSpriteNode(`Clip${i}`, 'textures/jiazi', this.root);
      const pos = designToWorld(clipXs[i], 400);
      clipNode.setPosition(pos.x, pos.y);

      const body = clipNode.addComponent(RigidBody2D);
      body.type = ERigidBody2DType.Static;
      body.fixedRotation = true;
      const collider = clipNode.addComponent(BoxCollider2D);
      collider.group = GameConfig.GROUP_INDEX_CLIP;
      collider.apply();

      const entity: ClipEntity = { id: `clip-${i}`, isUsing: false };
      this.registry.bind(clipNode.uuid, { kind: 'clip', clip: entity });
      collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);

      const clipView: ClipView = { entity, node: clipNode, body };
      this.clips.push(clipView);
      clipBodies.push(body);
    }

    const groundBody = this.groundNode.addComponent(RigidBody2D);
    groundBody.type = ERigidBody2DType.Static;

    const ropePairs: [RigidBody2D, RigidBody2D][] = [
      [groundBody, clipBodies[0]],
      [clipBodies[0], clipBodies[1]],
      [clipBodies[1], clipBodies[2]],
      [clipBodies[2], groundBody],
    ];

    for (const [a, b] of ropePairs) {
      await this.createRope(a, b);
    }
  }

  private createEdgeCollider(): void {
    const w = GameConfig.DESIGN_WIDTH;
    const h = GameConfig.DESIGN_HEIGHT;
    const edges = [
      { x: w / 2, y: -10, sx: w + 240, sy: 20 },
      { x: w / 2, y: h + 75, sx: w + 240, sy: 20 },
      { x: -60, y: h / 2, sx: 20, sy: h + 240 },
      { x: w + 60, y: h / 2, sx: 20, sy: h + 240 },
    ];
    for (const e of edges) {
      const node = new Node('Edge');
      const pos = designToWorld(e.x, e.y);
      node.setPosition(pos.x, pos.y);
      const body = node.addComponent(RigidBody2D);
      body.type = ERigidBody2DType.Static;
      const collider = node.addComponent(BoxCollider2D);
      collider.size = new Size(e.sx, e.sy);
      collider.group = 0;
      collider.apply();
      collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
      this.groundNode.addChild(node);
    }
  }

  private async createRope(bodyA: RigidBody2D, bodyB: RigidBody2D): Promise<void> {
    const ropeRoot = new Node('Rope');
    this.root.addChild(ropeRoot);

    const jointNode = new Node('RopeJoint');
    ropeRoot.addChild(jointNode);
    const joint = jointNode.addComponent(DistanceJoint2D);
    joint.connectedBody = bodyB;
    joint.autoCalcDistance = true;
    joint.maxLength = 500;

    const anchorA = this.getAnchorPix(bodyA, new Vec2(0, 0));
    const anchorB = this.getAnchorPix(bodyB, new Vec2(0, 0));
    const verlet = new VerletRope(anchorA, anchorB);
    const renderer = new RopeRenderer(ropeRoot);
    await renderer.init(verlet.segmentCount);

    this.ropes.push({ joint, verlet, renderer, bodyA, bodyB });
  }

  private async spawnPhoto(initial: boolean): Promise<void> {
    const photoId = this.session.photoStateMachine.randomPhotoId();
    const entity = this.session.photoStateMachine.create(photoId);
    const texturePath = `textures/photo_${photoId + 1}_2`;
    const node = await createSpriteNode(`Photo_${entity.id}`, texturePath, this.root);
    const x = 100 + Math.random() * 500;
    const y = 60;
    const pos = designToWorld(x, y);
    node.setPosition(pos.x, pos.y);

    const body = node.addComponent(RigidBody2D);
    body.type = ERigidBody2DType.Dynamic;
    const collider = node.addComponent(BoxCollider2D);
    collider.group = GameConfig.GROUP_INDEX_PHOTO;
    collider.density = GameConfig.PHOTO_DENSITY;
    collider.friction = GameConfig.PHOTO_FRICTION;
    collider.apply();
    collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);

    body.linearVelocity = new Vec2(-2 + Math.random() * 4, 1);
    this.registry.bind(node.uuid, { kind: 'photo', photo: entity });

    const view: PhotoView = { entity, node, body, drying: false };
    this.photos.set(entity.id, view);
    this.floatingPhotoId = entity.id;

    if (initial) {
      this.photoSpawnTimer = 0;
    }
  }

  private onBeginContact = (self: BoxCollider2D, other: BoxCollider2D, contact: IPhysics2DContact | null): void => {
    const a = this.resolveBinding(self.node);
    const b = this.resolveBinding(other.node);
    if (!a || !b) return;

    if (a.kind === 'photo' && b.kind === 'ground') {
      this.markPhotoGone(a.photo!);
    } else if (b.kind === 'photo' && a.kind === 'ground') {
      this.markPhotoGone(b.photo!);
    } else if (a.kind === 'photo' && b.kind === 'clip') {
      this.tryHangPhoto(a.photo!, b.clip!);
    } else if (b.kind === 'photo' && a.kind === 'clip') {
      this.tryHangPhoto(b.photo!, a.clip!);
    }
  };

  private tryHangPhoto(photo: PhotoEntity, clip: ClipEntity): void {
    if (clip.isUsing || photo.state !== PhotoState.Floating) return;
    if (!this.session.photoStateMachine.hang(photo, clip.id)) return;
    clip.isUsing = true;

    const view = this.photos.get(photo.id);
    const clipView = this.clips.find((c) => c.entity.id === clip.id);
    if (!view || !clipView) return;

    const hingeNode = new Node('Hinge');
    view.node.addChild(hingeNode);
    const hinge = hingeNode.addComponent(HingeJoint2D);
    hinge.connectedBody = clipView.body;
    clipView.hingeJoint = hinge;

    void this.playDryingAnimation(view);
  }

  private async playDryingAnimation(view: PhotoView): Promise<void> {
    if (view.drying) return;
    view.drying = true;
    const sprite = view.node.getComponent(Sprite)!;
    const frame2 = await loadSpriteFrame(`textures/photo_${view.entity.photoId + 1}_2`);
    const frame1 = await loadSpriteFrame(`textures/photo_${view.entity.photoId + 1}_1`);
    sprite.spriteFrame = frame2;
    await this.wait(GameConfig.TIME_TO_BASK_PHOTO);
    sprite.spriteFrame = frame1;
    await this.wait(GameConfig.TIME_TO_BASK_PHOTO);
    await this.fadeOutAndScore(view);
  }

  private async fadeOutAndScore(view: PhotoView): Promise<void> {
    let opacity = view.node.getComponent(UIOpacity);
    if (!opacity) opacity = view.node.addComponent(UIOpacity);
    await new Promise<void>((resolve) => {
      tween(opacity!)
        .to(1.5, { opacity: 0 })
        .call(resolve)
        .start();
    });
    this.onPhotoBasked(view);
  }

  private onPhotoBasked(view: PhotoView): void {
    this.session.photoStateMachine.markFinished(view.entity);
    const surprise = this.session.onPhotoBasked();
    this.scoreLabel.string = String(this.session.scoreManager.sessionBasked);

    const clip = this.clips.find((c) => c.entity.id === view.entity.clipId);
    if (clip) {
      clip.entity.isUsing = false;
      clip.hingeJoint?.destroy();
      clip.hingeJoint = undefined;
    }

    this.destroyPhoto(view);
    this.session.photoStateMachine.markGone(view.entity);

    if (surprise) {
      this.session.persistTotal();
      this.router.goToSurprise();
    }
  }

  private markPhotoGone(photo: PhotoEntity): void {
    if (photo.state === PhotoState.Gone) return;
    this.session.photoStateMachine.markGone(photo);
    const view = this.photos.get(photo.id);
    if (view) this.destroyPhoto(view);
  }

  private destroyPhoto(view: PhotoView): void {
    if (this.floatingPhotoId === view.entity.id) this.floatingPhotoId = null;
    this.registry.unbind(view.node.uuid);
    this.photos.delete(view.entity.id);
    view.node.destroy();
  }

  private resolveBinding(node: Node): BodyBinding | undefined {
    let current: Node | null = node;
    while (current) {
      const binding = this.registry.get(current.uuid);
      if (binding) return binding;
      current = current.parent;
    }
    return undefined;
  }

  private syncBodyToNode(body: RigidBody2D, node: Node): void {
    const pos = body.node.position;
    node.setPosition(pos.x, pos.y);
    node.setRotationFromEuler(0, 0, body.node.eulerAngles.z);
  }

  private getAnchorPix(body: RigidBody2D, localAnchor: Vec2): { x: number; y: number } {
    const p = body.node.position;
    return {
      x: p.x + GameConfig.DESIGN_WIDTH / 2 + localAnchor.x,
      y: p.y + GameConfig.DESIGN_HEIGHT / 2 + localAnchor.y,
    };
  }

  private designPosFromNode(node: Node): { x: number; y: number } {
    return {
      x: node.position.x + GameConfig.DESIGN_WIDTH / 2,
      y: node.position.y + GameConfig.DESIGN_HEIGHT / 2,
    };
  }

  private wait(seconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }
}
