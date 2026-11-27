// Keyboard + pointer input. The rest of the game reads a plain state object, so a
// staged scene or the demo driver can drive the turkey through the same surface.
window.GR = window.GR || {};

GR.Input = (function () {
  const state = {
    jumpHeld: false, jumpPressed: false,
    duckHeld: false,
    leftHeld: false, rightHeld: false,
    confirmPressed: false,   // start / restart
  };
  const down = {};

  function press(code) {
    if (down[code]) return;
    down[code] = true;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') { state.jumpPressed = true; state.jumpHeld = true; state.confirmPressed = true; }
    if (code === 'Enter') state.confirmPressed = true;
    if (code === 'ArrowDown' || code === 'KeyS') state.duckHeld = true;
    if (code === 'ArrowLeft' || code === 'KeyA') state.leftHeld = true;
    if (code === 'ArrowRight' || code === 'KeyD') state.rightHeld = true;
    if (code === 'KeyM') GR.Audio.toggleMute();
  }
  function release(code) {
    down[code] = false;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') state.jumpHeld = false;
    if (code === 'ArrowDown' || code === 'KeyS') state.duckHeld = false;
    if (code === 'ArrowLeft' || code === 'KeyA') state.leftHeld = false;
    if (code === 'ArrowRight' || code === 'KeyD') state.rightHeld = false;
  }

  window.addEventListener('keydown', function (e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    GR.Audio.unlock();
    press(e.code);
  });
  window.addEventListener('keyup', function (e) { release(e.code); });
  window.addEventListener('pointerdown', function () {
    GR.Audio.unlock();
    state.jumpPressed = true; state.confirmPressed = true;
  });

  return {
    state: state,
    // Called once per frame after the world has consumed the edge triggers.
    endFrame: function () { state.jumpPressed = false; state.confirmPressed = false; },
    reset: function () {
      state.jumpHeld = state.duckHeld = state.leftHeld = state.rightHeld = false;
      state.jumpPressed = state.confirmPressed = false;
    },
  };
})();
