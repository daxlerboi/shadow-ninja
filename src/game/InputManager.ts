export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  attack: boolean;
  attackPressed: boolean;
  shuriken: boolean;
  shurikenPressed: boolean;
  pause: boolean;
}

export class InputManager {
  private keys: { [key: string]: boolean } = {};
  private prevKeys: { [key: string]: boolean } = {};
  private touchState = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    shuriken: false,
  };
  private prevTouchState = {
    jump: false,
    attack: false,
    shuriken: false,
  };

  constructor() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  public setTouchButton(action: 'left' | 'right' | 'jump' | 'attack' | 'shuriken', isDown: boolean) {
    this.touchState[action] = isDown;
  }

  public update() {
    this.prevKeys = { ...this.keys };
    this.prevTouchState = {
      jump: this.touchState.jump,
      attack: this.touchState.attack,
      shuriken: this.touchState.shuriken,
    };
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
    const jumpPressed = (jumpKey && !wasJumpKey) || (this.touchState.jump && !this.prevTouchState.jump);

    const attackKey = isKeyDown('KeyJ');
    const wasAttackKey = wasKeyDown('KeyJ');
    const attack = attackKey || this.touchState.attack;
    const attackPressed = (attackKey && !wasAttackKey) || (this.touchState.attack && !this.prevTouchState.attack);

    const shurikenKey = isKeyDown('KeyK');
    const wasShurikenKey = wasKeyDown('KeyK');
    const shuriken = shurikenKey || this.touchState.shuriken;
    const shurikenPressed = (shurikenKey && !wasShurikenKey) || (this.touchState.shuriken && !this.prevTouchState.shuriken);

    const pause = isKeyDown('Escape') || isKeyDown('KeyP');

    return {
      left,
      right,
      up,
      down,
      jump,
      jumpPressed,
      attack,
      attackPressed,
      shuriken,
      shurikenPressed,
      pause,
    };
  }
}
