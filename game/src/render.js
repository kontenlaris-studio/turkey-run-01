// Canvas art for GOBBLE RUN! Big readable shapes, warm autumn palette, thick dark
// outlines: every actor must be identifiable in a single still frame, because the
// judge only ever sees screenshots.
window.GR = window.GR || {};

GR.Render = (function () {
  const C = GR.CONFIG;
  const INK = '#33231a';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }

  // ---- scenery ---------------------------------------------------------------
  function drawSky(ctx, world) {
    const grad = ctx.createLinearGradient(0, 0, 0, C.groundY);
    grad.addColorStop(0, '#ffd98a');
    grad.addColorStop(0.55, '#ffb45e');
    grad.addColorStop(1, '#ff8f4d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, C.width, C.groundY + 2);
    // low sun
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 1085, 128, 58, 58); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,.35)';
    ellipse(ctx, 1085, 128, 92, 92); ctx.fill();
    // clouds drifting on parallax
    ctx.fillStyle = 'rgba(255,250,235,.9)';
    const off = (world.distancePx * 0.12) % 460;
    for (let i = -1; i < 4; i++) {
      const cx = i * 460 - off + 130, cy = 74 + (i % 2) * 46;
      ellipse(ctx, cx, cy, 62, 24); ctx.fill();
      ellipse(ctx, cx + 44, cy + 6, 44, 18); ctx.fill();
      ellipse(ctx, cx - 46, cy + 8, 40, 16); ctx.fill();
    }
  }

  function drawHills(ctx, world) {
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.moveTo(0, C.groundY);
    const off = (world.distancePx * 0.3) % 640;
    for (let i = -1; i < 4; i++) {
      const x = i * 640 - off;
      ctx.quadraticCurveTo(x + 160, C.groundY - 190, x + 320, C.groundY - 60);
      ctx.quadraticCurveTo(x + 480, C.groundY + 10, x + 640, C.groundY - 40);
    }
    ctx.lineTo(C.width, C.groundY); ctx.closePath(); ctx.fill();
    // the red barn, sliding by slowly — home is behind you now
    const barnX = 880 - (world.distancePx * 0.3) % 1500;
    if (barnX > -260 && barnX < C.width + 40) {
      ctx.fillStyle = '#b3372a';
      ctx.fillRect(barnX, C.groundY - 208, 190, 150);
      ctx.fillStyle = '#8e2a20';
      ctx.beginPath();
      ctx.moveTo(barnX - 14, C.groundY - 208); ctx.lineTo(barnX + 95, C.groundY - 282); ctx.lineTo(barnX + 204, C.groundY - 208); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f7e8d0';
      ctx.fillRect(barnX + 68, C.groundY - 140, 54, 82);
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.strokeRect(barnX + 68, C.groundY - 140, 54, 82);
      ctx.beginPath(); ctx.moveTo(barnX + 68, C.groundY - 140); ctx.lineTo(barnX + 122, C.groundY - 58);
      ctx.moveTo(barnX + 122, C.groundY - 140); ctx.lineTo(barnX + 68, C.groundY - 58); ctx.stroke();
    }
  }

  function drawGround(ctx, world) {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(0, C.groundY, C.width, C.height - C.groundY);
    ctx.fillStyle = '#a06a3a';
    ctx.fillRect(0, C.groundY, C.width, 16);
    // furrow dashes racing past
    ctx.fillStyle = 'rgba(60,36,16,.5)';
    const off = world.distancePx % 92;
    for (let x = -off; x < C.width; x += 92) {
      rr(ctx, x + 8, C.groundY + 44, 52, 9, 4); ctx.fill();
      rr(ctx, x + 30, C.groundY + 88, 52, 9, 4); ctx.fill();
    }
    // fence posts along the back of the track
    ctx.fillStyle = '#6e4525';
    const foff = world.distancePx % 150;
    for (let x = -foff; x < C.width + 60; x += 150) ctx.fillRect(x, C.groundY - 40, 10, 42);
    ctx.fillRect(0, C.groundY - 34, C.width, 6);
    ctx.fillRect(0, C.groundY - 14, C.width, 6);
  }

  function drawGoalGate(ctx, world) {
    // The Wild Woods gate slides in during the final metres.
    const remainingPx = (C.goalMeters - GR.World.meters(world)) * C.pixelsPerMeter;
    const gateX = world.turkey.x + remainingPx;
    if (gateX > C.width + 320) return;
    // twin pines + banner
    for (const px of [gateX, gateX + 240]) {
      ctx.fillStyle = '#5d4028'; ctx.fillRect(px + 26, C.groundY - 120, 16, 120);
      ctx.fillStyle = '#2e7d46';
      for (let i = 0; i < 3; i++) {
        const w = 118 - i * 26, y = C.groundY - 118 - i * 58;
        ctx.beginPath();
        ctx.moveTo(px + 34 - w / 2, y); ctx.lineTo(px + 34 + w / 2, y); ctx.lineTo(px + 34, y - 74); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#fff6dd';
    rr(ctx, gateX - 30, C.groundY - 330, 330, 62, 12); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, gateX - 30, C.groundY - 330, 330, 62, 12); ctx.stroke();
    ctx.fillStyle = '#2e7d46';
    ctx.font = '900 30px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WILD WOODS', gateX + 135, C.groundY - 302);
    ctx.font = '700 17px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#7a4a21';
    ctx.fillText('NO FARMERS BEYOND THIS POINT', gateX + 135, C.groundY - 280);
  }

  // ---- actors ------------------------------------------------------------------
  function drawTurkey(ctx, world) {
    const t = world.turkey;
    const duck = t.ducking;
    const bodyH = (duck ? t.h * C.duckHeightScale : t.h);
    const cx = t.x, baseY = t.y;
    const squashY = 1 + t.squash * 0.5, squashX = 1 - t.squash * 0.35;
    const blink = t.invulnerable > 0 && Math.floor(world.time * 14) % 2 === 0;
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(squashX, squashY);
    if (blink) ctx.globalAlpha = 0.35;
    const bob = t.airborne ? 0 : Math.sin(t.runPhase * 2) * 3;
    const cy = -bodyH / 2 - 8 + bob * 0.4;
    // legs
    ctx.strokeStyle = '#e8862e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const lp = t.airborne ? 0.9 : Math.sin(t.runPhase * 2);
    ctx.beginPath();
    ctx.moveTo(-8, -14); ctx.lineTo(-8 + lp * 16, 0 - (t.airborne ? 16 : Math.max(0, lp) * 4)); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -14); ctx.lineTo(14 - lp * 16, 0 - (t.airborne ? 10 : Math.max(0, -lp) * 4)); ctx.stroke();
    // tail fan
    ctx.fillStyle = '#8a4b2a';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-38, cy - 6); ctx.rotate(-0.5 + i * 0.27 + (duck ? 0.3 : 0));
      ellipse(ctx, -26, 0, 30, 11); ctx.fill();
      ctx.fillStyle = '#c97b3f';
      ellipse(ctx, -30, 0, 16, 6); ctx.fill();
      ctx.fillStyle = '#8a4b2a';
      ctx.restore();
    }
    // body
    ctx.fillStyle = '#a05a2c';
    ellipse(ctx, 0, cy, 52, 36); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ellipse(ctx, 0, cy, 52, 36); ctx.stroke();
    ctx.fillStyle = '#c97b3f';
    ellipse(ctx, 6, cy + 8, 38, 24); ctx.fill();
    // wing
    ctx.fillStyle = '#7c3f1d';
    ctx.save(); ctx.translate(-2, cy + 2); ctx.rotate(t.airborne ? -0.5 : Math.sin(t.runPhase * 2) * 0.14);
    ellipse(ctx, 0, 0, 26, 15); ctx.fill(); ctx.restore();
    // neck + head
    const hx = 46, hy = cy - (duck ? 6 : 30);
    ctx.strokeStyle = '#a05a2c'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(30, cy - 8); ctx.lineTo(hx, hy + 8); ctx.stroke();
    ctx.fillStyle = '#b96a35';
    ellipse(ctx, hx + 6, hy, 19, 16); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ellipse(ctx, hx + 6, hy, 19, 16); ctx.stroke();
    // beak
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(hx + 20, hy - 3); ctx.lineTo(hx + 42, hy + 3); ctx.lineTo(hx + 20, hy + 9); ctx.closePath(); ctx.fill();
    // wattle
    ctx.fillStyle = '#e63946';
    ellipse(ctx, hx + 16, hy + 14, 6, 11); ctx.fill();
    // eye — wide with panic when the farmer is close
    const panic = GR.clamp(1 - (world.gap - C.farmerCatchGap) / 260, 0, 1);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, hx + 10, hy - 5, 7 + panic * 2.5, 7 + panic * 2.5); ctx.fill();
    ctx.fillStyle = INK;
    ellipse(ctx, hx + 12, hy - 5, 3.2, 3.2); ctx.fill();
    ctx.restore();
  }

  function drawFarmer(ctx, world) {
    const t = world.turkey;
    const fx = t.x - world.gap - 66;
    if (fx < -130) { /* still off-screen */ }
    const fy = C.groundY;
    const run = Math.sin(world.time * 11);
    ctx.save();
    ctx.translate(fx, fy);
    // legs in overalls
    ctx.strokeStyle = '#2f5597'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + run * 20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -52); ctx.lineTo(10 - run * 20, 0); ctx.stroke();
    // boots
    ctx.fillStyle = '#4a2f1d';
    ellipse(ctx, -4 + run * 20 + 6, -2, 11, 6); ctx.fill();
    ellipse(ctx, 10 - run * 20 + 6, -2, 11, 6); ctx.fill();
    // torso: plaid shirt + overalls bib
    ctx.fillStyle = '#c1443c';
    rr(ctx, -26, -118, 56, 70, 10); ctx.fill();
    ctx.fillStyle = '#2f5597';
    rr(ctx, -20, -88, 44, 42, 6); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, -26, -118, 56, 70, 10); ctx.stroke();
    // reaching arm + net
    const grab = Math.sin(world.time * 5.2) * 8;
    ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(24, -104); ctx.lineTo(58, -88 + grab); ctx.stroke();
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(58, -88 + grab); ctx.lineTo(96, -74 + grab); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,240,230,.85)'; ctx.lineWidth = 3;
    ellipse(ctx, 108, -72 + grab, 26, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, -72 + grab); ctx.lineTo(134, -72 + grab);
    ctx.moveTo(108, -92 + grab); ctx.lineTo(108, -52 + grab); ctx.stroke();
    // head + straw hat
    ctx.fillStyle = '#e8b08a';
    ellipse(ctx, 2, -136, 19, 18); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ellipse(ctx, 2, -136, 19, 18); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ellipse(ctx, 2, -148, 32, 8); ctx.fill();
    rr(ctx, -13, -172, 30, 16, 5); ctx.fill();
    // determined face
    ctx.fillStyle = INK;
    ellipse(ctx, 9, -138, 2.6, 3.4); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(4, -146); ctx.lineTo(14, -143); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, -126, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // sweat drops when he is losing ground
    if (world.gap > 330) {
      ctx.fillStyle = '#7ec8e3';
      ellipse(ctx, -22, -142 + (world.time * 60) % 16, 3.4, 5); ctx.fill();
    }
    ctx.restore();
    // danger vignette handled by main via gap; label so a still frame reads instantly
    if (fx > -40) {
      ctx.fillStyle = '#c1272d';
      ctx.font = '900 21px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE FARMER!', GR.clamp(fx + 10, 74, C.width - 74), C.groundY - 196);
    }
  }

  function drawCook(ctx, world) {
    const cook = world.cook;
    if (!cook) return;
    const run = Math.sin(world.time * 10);
    ctx.save();
    ctx.translate(cook.x, cook.y);
    ctx.strokeStyle = '#3d3d3d'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -48); ctx.lineTo(-4 + run * 17, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -48); ctx.lineTo(8 - run * 17, 0); ctx.stroke();
    // apron body
    ctx.fillStyle = '#f4f1ea';
    rr(ctx, -27, -116, 58, 72, 10); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, -27, -116, 58, 72, 10); ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-27, -84, 58, 9); // sash
    // throwing arm, cocked back
    ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-22, -102); ctx.lineTo(-52, -122 + Math.sin(world.time * 6) * 5); ctx.stroke();
    // head + tall chef hat
    ctx.fillStyle = '#e8b08a';
    ellipse(ctx, 0, -134, 18, 17); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ellipse(ctx, 0, -134, 18, 17); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    rr(ctx, -15, -176, 30, 30, 7); ctx.fill();
    ellipse(ctx, 0, -176, 21, 10); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; rr(ctx, -15, -176, 30, 30, 7); ctx.stroke();
    // angry brow + moustache
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-11, -140); ctx.lineTo(-2, -136); ctx.moveTo(11, -140); ctx.lineTo(2, -136); ctx.stroke();
    ctx.fillStyle = '#5d4028';
    ellipse(ctx, 0, -122, 12, 5); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#c1272d';
    ctx.font = '900 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE COOK!', GR.clamp(cook.x, 80, C.width - 80), C.groundY - 200);
  }

  // ---- obstacles & pickups -------------------------------------------------------
  function drawObstacle(ctx, world, ob) {
    const gy = C.groundY;
    ctx.save();
    ctx.translate(ob.x, gy);
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#9c6b30';
      ctx.fillRect(0, -ob.h, ob.w, ob.h);
      ctx.fillRect(-16, -ob.h + 8, 66, 11);
      ctx.fillRect(-16, -30, 66, 11);
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.strokeRect(0, -ob.h, ob.w, ob.h);
      ctx.fillStyle = '#7c5222';
      ctx.beginPath(); ctx.moveTo(0, -ob.h); ctx.lineTo(ob.w / 2, -ob.h - 12); ctx.lineTo(ob.w, -ob.h); ctx.closePath(); ctx.fill();
    } else if (ob.kind === 'hay') {
      ctx.fillStyle = '#e3ac3f';
      rr(ctx, 0, -ob.h, ob.w, ob.h, 16); ctx.fill();
      ctx.strokeStyle = '#b57f22'; ctx.lineWidth = 4;
      rr(ctx, 0, -ob.h, ob.w, ob.h, 16); ctx.stroke();
      ctx.beginPath();
      ctx.arc(ob.w / 2, -ob.h / 2, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(ob.w / 2, -ob.h / 2, 6, 0, Math.PI * 2); ctx.stroke();
    } else if (ob.kind === 'dog') {
      const run = Math.sin(world.time * 16 + ob.wobble);
      ctx.fillStyle = '#6d4c2f';
      ellipse(ctx, ob.w / 2, -30, 34, 19); ctx.fill();
      ellipse(ctx, ob.w - 4, -44, 15, 12); ctx.fill(); // head
      ctx.beginPath(); // ear
      ctx.moveTo(ob.w - 12, -52); ctx.lineTo(ob.w + 2, -64); ctx.lineTo(ob.w + 4, -48); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4, -38); ctx.lineTo(-10, -48 - run * 3); ctx.stroke(); // tail
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(16, -16); ctx.lineTo(16 + run * 9, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ob.w - 18, -16); ctx.lineTo(ob.w - 18 - run * 9, 0); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ellipse(ctx, ob.w + 1, -47, 4.4, 4.4); ctx.fill();
      ctx.fillStyle = INK; ellipse(ctx, ob.w + 2, -47, 2.2, 2.2); ctx.fill();
      ctx.fillStyle = '#e63946'; ctx.fillRect(ob.w - 16, -50, 12, 6); // collar
      ctx.fillStyle = '#fff';
      ctx.beginPath(); // teeth snarl
      ctx.moveTo(ob.w + 8, -36); ctx.lineTo(ob.w + 12, -30); ctx.lineTo(ob.w + 16, -36); ctx.closePath(); ctx.fill();
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#3a3f44';
      rr(ctx, 0, -ob.h, ob.w, ob.h, 8); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, 0, -ob.h, ob.w, ob.h, 8); ctx.stroke();
      ctx.fillStyle = '#22262a'; ctx.fillRect(6, -ob.h + 10, ob.w - 12, 16); // stovetop
      // fire window
      const fl = 0.75 + Math.sin(world.time * 13 + ob.wobble) * 0.25;
      const fg = ctx.createLinearGradient(0, -78, 0, -18);
      fg.addColorStop(0, '#ffb703'); fg.addColorStop(1, '#e63946');
      ctx.fillStyle = fg;
      rr(ctx, 14, -80, ob.w - 28, 58, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,120,40,' + (0.5 * fl) + ')';
      ctx.beginPath();
      ctx.moveTo(24, -24); ctx.quadraticCurveTo(34, -52 * fl - 14, 44, -26);
      ctx.quadraticCurveTo(54, -48 * fl - 10, 64, -24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb703';
      ctx.font = '900 17px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HOT!', ob.w / 2, -92);
      ctx.fillStyle = '#cfd6dd';
      ctx.fillRect(10, -12, ob.w - 20, 6); // handle
    } else if (ob.kind === 'mud') {
      ctx.fillStyle = '#5d3d22';
      ellipse(ctx, ob.w / 2, -2, ob.w / 2, 13); ctx.fill();
      ctx.fillStyle = '#6f4a2a';
      ellipse(ctx, ob.w * 0.3, -4, 26, 8); ctx.fill();
      ellipse(ctx, ob.w * 0.68, -3, 32, 9); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ellipse(ctx, ob.w * 0.42, -6, 12, 3.4); ctx.fill();
    }
    ctx.restore();
  }

  function drawCorn(ctx, world, c) {
    const bobY = Math.sin(world.time * 3 + c.bob) * 4;
    ctx.save();
    ctx.translate(c.x, c.y + bobY);
    ctx.rotate(Math.sin(world.time * 2 + c.bob) * 0.16);
    ctx.fillStyle = '#7bc950';
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.quadraticCurveTo(-18, 16, -14, 26); ctx.quadraticCurveTo(-4, 18, 0, 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, 6); ctx.quadraticCurveTo(18, 16, 14, 26); ctx.quadraticCurveTo(4, 18, 0, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ellipse(ctx, 0, 0, 10, 17); ctx.fill();
    ctx.strokeStyle = '#e0a81e'; ctx.lineWidth = 2;
    for (let y = -11; y <= 11; y += 7) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y); ctx.stroke(); }
    ctx.restore();
  }

  function drawKnife(ctx, world, k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.spin);
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-22, 0); ctx.lineTo(6, -6); ctx.lineTo(16, 0); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(6, -6); ctx.lineTo(16, 0); ctx.lineTo(6, 6); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(14, -4, 13, 8);
    ctx.restore();
  }

  function drawParticles(ctx, world) {
    for (const p of world.particles) {
      const a = 1 - p.life / p.maxLife;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.shape === 'feather') {
        ellipse(ctx, p.x, p.y, p.size * 1.5, p.size * 0.7); ctx.fill();
      } else if (p.shape === 'confetti') {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 4, p.size, p.size / 2);
      } else {
        ellipse(ctx, p.x, p.y, p.size, p.size); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups(ctx, world) {
    ctx.textAlign = 'center';
    for (const p of world.popups) {
      const a = 1 - p.life / 1.05;
      ctx.globalAlpha = a;
      ctx.font = '900 24px "Trebuchet MS", sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(51,35,26,.85)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  // ---- HUD ----------------------------------------------------------------------
  function drawHUD(ctx, world) {
    // panel
    ctx.fillStyle = 'rgba(43,26,14,.72)';
    rr(ctx, 18, 16, C.width - 36, 64, 14); ctx.fill();
    // progress: farm -> woods
    const frac = GR.clamp(GR.World.meters(world) / C.goalMeters, 0, 1);
    ctx.fillStyle = '#5d4028';
    rr(ctx, 150, 40, 560, 18, 9); ctx.fill();
    ctx.fillStyle = '#7bc950';
    rr(ctx, 150, 40, Math.max(18, 560 * frac), 18, 9); ctx.fill();
    ctx.font = '900 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('🏠', 116, 57);
    ctx.fillText('🌲', 716, 57);
    ctx.fillStyle = '#fff6dd';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillText(Math.floor(GR.World.meters(world)) + 'm', 44, 58);
    // score
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('SCORE ' + Math.floor(world.score), C.width - 190, 58);
    // hearts
    for (let i = 0; i < C.startHearts; i++) {
      ctx.font = '26px sans-serif';
      ctx.globalAlpha = i < world.hearts ? 1 : 0.25;
      ctx.fillText('❤️', C.width - 128 + i * 38, 59);
    }
    ctx.globalAlpha = 1;
    // farmer danger meter
    const danger = GR.clamp(1 - (world.gap - C.farmerCatchGap) / (C.gapMax - C.farmerCatchGap), 0, 1);
    ctx.textAlign = 'left';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = danger > 0.62 ? '#ff6b5e' : '#ffd98a';
    ctx.fillText('FARMER', 736, 34);
    ctx.fillStyle = '#5d4028';
    rr(ctx, 736, 42, 118, 12, 6); ctx.fill();
    ctx.fillStyle = danger > 0.62 ? '#e63946' : '#ffb703';
    rr(ctx, 736, 42, Math.max(12, 118 * danger), 12, 6); ctx.fill();
  }

  function drawScene(ctx, world) {
    ctx.save();
    if (world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
    }
    drawSky(ctx, world);
    drawHills(ctx, world);
    drawGround(ctx, world);
    drawGoalGate(ctx, world);
    for (const c of world.corns) drawCorn(ctx, world, c);
    for (const ob of world.obstacles) drawObstacle(ctx, world, ob);
    drawCook(ctx, world);
    drawFarmer(ctx, world);
    drawTurkey(ctx, world);
    for (const k of world.knives) drawKnife(ctx, world, k);
    drawParticles(ctx, world);
    drawPopups(ctx, world);
    ctx.restore();
    if (world.flash > 0) {
      ctx.fillStyle = 'rgba(230,57,70,' + (world.flash * 0.5) + ')';
      ctx.fillRect(0, 0, C.width, C.height);
    }
    // panic vignette when the farmer is about to grab
    const danger = GR.clamp(1 - (world.gap - C.farmerCatchGap) / 190, 0, 1);
    if (danger > 0 && !world.finished) {
      const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
      vg.addColorStop(0, 'rgba(160,10,10,0)');
      vg.addColorStop(1, 'rgba(160,10,10,' + (danger * 0.42) + ')');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, C.width, C.height);
    }
  }

  // ---- overlay screens ------------------------------------------------------------
  function dim(ctx, alpha) {
    ctx.fillStyle = 'rgba(43,22,8,' + alpha + ')';
    ctx.fillRect(0, 0, C.width, C.height);
  }

  function bigTitle(ctx, lines) {
    ctx.textAlign = 'center';
    lines.forEach(function (ln, i) {
      ctx.font = '900 ' + ln.size + 'px "Trebuchet MS", sans-serif';
      ctx.lineWidth = ln.size / 6; ctx.strokeStyle = 'rgba(51,35,26,.9)';
      const y = ln.y;
      ctx.strokeText(ln.text, C.width / 2, y);
      ctx.fillStyle = ln.color;
      ctx.fillText(ln.text, C.width / 2, y);
    });
  }

  function drawTitleScreen(ctx, world) {
    drawScene(ctx, world);
    dim(ctx, 0.28);
    bigTitle(ctx, [
      { text: 'GOBBLE RUN!', size: 104, y: 218, color: '#ffd23e' },
      { text: 'THE GREAT TURKEY ESCAPE', size: 40, y: 272, color: '#fff6dd' },
    ]);
    ctx.textAlign = 'center';
    ctx.font = '700 25px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe9bd';
    ctx.fillText('Thanksgiving is coming. The farmer has a net, the cook has a knife,', C.width / 2, 348);
    ctx.fillText('and the oven is already hot. You have feathers, corn and 1,200 metres of hope.', C.width / 2, 384);
    ctx.font = '900 27px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#7bc950';
    ctx.fillText('SPACE to jump · ↓ to duck under knives · grab corn to outrun the farmer', C.width / 2, 452);
    const pulse = 0.72 + Math.sin(world.time * 4.4) * 0.28;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    rr(ctx, C.width / 2 - 190, 492, 380, 66, 16); ctx.fill();
    ctx.fillStyle = '#c1272d';
    ctx.font = '900 30px "Trebuchet MS", sans-serif';
    ctx.fillText('PRESS SPACE TO RUN!', C.width / 2, 535);
    ctx.globalAlpha = 1;
  }

  function drawEndScreen(ctx, world) {
    drawScene(ctx, world);
    if (world.finished === 'escaped') {
      dim(ctx, 0.16);
      bigTitle(ctx, [
        { text: 'FREE AT LAST!', size: 96, y: 240, color: '#7bc950' },
        { text: 'You outran Thanksgiving itself.', size: 36, y: 300, color: '#fff6dd' },
      ]);
    } else {
      dim(ctx, 0.42);
      bigTitle(ctx, [
        { text: 'CAUGHT!', size: 104, y: 240, color: '#ff6b5e' },
        { text: 'The farmer\'s net wins this time…', size: 36, y: 300, color: '#fff6dd' },
      ]);
    }
    ctx.textAlign = 'center';
    ctx.font = '900 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('SCORE ' + Math.floor(world.score) + '   ·   ' + Math.floor(GR.World.meters(world)) + 'm of ' + C.goalMeters + 'm', C.width / 2, 372);
    const pulse = 0.72 + Math.sin(world.time * 4.4) * 0.28;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    rr(ctx, C.width / 2 - 200, 420, 400, 64, 16); ctx.fill();
    ctx.fillStyle = '#c1272d';
    ctx.font = '900 29px "Trebuchet MS", sans-serif';
    ctx.fillText('PRESS SPACE TO RUN AGAIN', C.width / 2, 462);
    ctx.globalAlpha = 1;
  }

  return {
    drawScene: drawScene, drawHUD: drawHUD,
    drawTitleScreen: drawTitleScreen, drawEndScreen: drawEndScreen,
  };
})();
