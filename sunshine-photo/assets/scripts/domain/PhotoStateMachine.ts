import { GameConfig } from './GameConfig';
import { PhotoEntity, PhotoState } from './PhotoState';

export class PhotoStateMachine {
  private nextId = 0;

  create(photoId: number): PhotoEntity {
    return {
      id: `photo-${this.nextId++}`,
      photoId,
      state: PhotoState.Floating,
      hasConnected: false,
    };
  }

  canTransition(from: PhotoState, to: PhotoState): boolean {
    const allowed: Record<PhotoState, PhotoState[]> = {
      [PhotoState.Unborn]: [PhotoState.Floating],
      [PhotoState.Floating]: [PhotoState.Hanging, PhotoState.Gone],
      [PhotoState.Hanging]: [PhotoState.Finished],
      [PhotoState.Finished]: [PhotoState.Gone],
      [PhotoState.Gone]: [],
    };
    return allowed[from]?.includes(to) ?? false;
  }

  transition(photo: PhotoEntity, to: PhotoState): boolean {
    if (!this.canTransition(photo.state, to)) {
      return false;
    }
    photo.state = to;
    return true;
  }

  hang(photo: PhotoEntity, clipId: string): boolean {
    if (!this.canTransition(photo.state, PhotoState.Hanging) || photo.hasConnected) {
      return false;
    }
    photo.state = PhotoState.Hanging;
    photo.clipId = clipId;
    photo.hasConnected = true;
    return true;
  }

  markGone(photo: PhotoEntity): boolean {
    return this.transition(photo, PhotoState.Gone);
  }

  markFinished(photo: PhotoEntity): boolean {
    return this.transition(photo, PhotoState.Finished);
  }

  randomPhotoId(): number {
    return Math.floor(Math.random() * GameConfig.MAX_PHOTO_ID);
  }
}
