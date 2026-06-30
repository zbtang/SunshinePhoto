export enum PhotoState {
  Unborn = 0,
  Floating = 1,
  Hanging = 2,
  Gone = 3,
  Finished = 4,
}

export interface PhotoEntity {
  id: string;
  photoId: number;
  state: PhotoState;
  clipId?: string;
  hasConnected: boolean;
}

export interface ClipEntity {
  id: string;
  isUsing: boolean;
}
