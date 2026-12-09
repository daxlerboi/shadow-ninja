export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  jumpReleased: boolean;
  attack: boolean;
  attackPressed: boolean;
  shuriken: boolean;
  shurikenPressed: boolean;
  dash: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
}

export type TouchAction = 'left' | 'right' | 'jump' | 'attack' | 'shuriken' | 'dash';

export class InputManager {
  private keys: { [key: string]: boolean } = {};
  private prevKeys: { [key: string]: boolean } = {};
  private touchState: Record<TouchAction, boolean> = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    shuriken: false,
    dash: false,
  };
  private prevTouchState: Record<TouchAction, boolean> = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    shuriken: false,
    dash: false,
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleBlur = () => {
    this.keys = {};
    this.resetTouch();
  };

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public dispose() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.keys = {};
    this.resetTouch();
  }

  public resetTouch() {
    this.touchState = {
      left: false,
      right: false,
      jump: false,
      attack: false,
      shuriken: false,
      dash: false,
    };
  }

  public setTouchButton(action: TouchAction, isDown: boolean) {
    this.touchState[action] = isDown;
  }

  public getState(): InputState {
    const isKeyDown = (code: string) => !!this.keys[code];
    const wasKeyDown = (code: string) => !!this.prevKeys[code];

    const left = isKeyDown('ArrowLeft') || isKeyDown('KeyA') || this.touchState.left;
    const right = isKeyDown('ArrowRight') || isKeyDown('KeyD') || this.touchState.right;
    const up = isKeyDown('ArrowUp') || isKeyDown('KeyW');
    const down = isKeyDown('ArrowDown') || isKeyDown('KeyS');

    const jumpKey = isKeyDown('Space') || isKeyDown('KeyW') || isKeyDown('ArrowUp');
    const wasJumpKey = wasKeyDown('Space') || wasKeyDown('KeyW') || wasKeyDown('ArrowUp');
    const jump = jumpKey || this.touchState.jump;
    const wasJump = wasJumpKey || this.prevTouchState.jump;
    const jumpPressed = jump && !wasJump;
    const jumpReleased = !jump && wasJump;

    const attackKey = isKeyDown('KeyJ');
    const wasAttackKey = wasKeyDown('KeyJ');
    const attack = attackKey || this.touchState.attack;
    const attackPressed = (attackKey && !wasAttackKey) || (this.touchState.attack && !this.prevTouchState.attack);

    const shurikenKey = isKeyDown('KeyK');
    const wasShurikenKey = wasKeyDown('KeyK');
    const shuriken = shurikenKey || this.touchState.shuriken;
    const shurikenPressed = (shurikenKey && !wasShurikenKey) || (this.touchState.shuriken && !this.prevTouchState.shuriken);

    const dashKey = isKeyDown('KeyL') || isKeyDown('ShiftLeft') || isKeyDown('ShiftRight');
    const wasDashKey = wasKeyDown('KeyL') || wasKeyDown('ShiftLeft') || wasKeyDown('ShiftRight');
    const dash = dashKey || this.touchState.dash;
    const dashPressed = (dashKey && !wasDashKey) || (this.touchState.dash && !this.prevTouchState.dash);

    const pauseKey = isKeyDown('Escape') || isKeyDown('KeyP');
    const wasPauseKey = wasKeyDown('Escape') || wasKeyDown('KeyP');
    const pausePressed = pauseKey && !wasPauseKey;

    return {
      left,
      right,
      up,
      down,
      jump,
      jumpPressed,
      jumpReleased,
      attack,
      attackPressed,
      shuriken,
      shurikenPressed,
      dash,
      dashPressed,
      pausePressed,
    };
  }

  public commitFrame() {
    this.prevKeys = { ...this.keys };
    this.prevTouchState = { ...this.touchState };
  }
}
