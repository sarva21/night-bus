/**
 * Layered atmospheric environment for NIGHT BUS.
 * Renders a dark rural road at midnight with a dark blue/grey palette.
 */
export class Environment {
  /**
   * @param {number} width
   * @param {number} height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Horizon & road geometry
    this.horizonY = Math.round(height * 0.56);
    this.roadTopY = this.horizonY + 18;
    this.roadBottomY = height;

    // Pre-generate deterministic silhouettes & vegetation so frames are stable
    this.distantTrees = this._generateTreeLine(28, 70, 130, 0.35);
    this.midForest = this._generateTreeLine(42, 110, 210, 0.55);
    this.roadsideBrush = this._generateBrush(24);
    this.streetlights = this._generateStreetlights();
  }

  /**
   * @param {number} count
   * @param {number} minH
   * @param {number} maxH
   * @param {number} density
   */
  _generateTreeLine(count, minH, maxH, density) {
    const trees = [];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const x = t * this.width + Math.sin(i * 12.9898) * 18;
      const h = minH + ((Math.sin(i * 78.233) * 0.5 + 0.5) * (maxH - minH));
      const w = 18 + ((Math.cos(i * 45.164) * 0.5 + 0.5) * 26) * density;
      const lean = Math.sin(i * 3.7) * 4;
      trees.push({ x, h, w, lean });
    }
    return trees;
  }

  /**
   * @param {number} count
   */
  _generateBrush(count) {
    const items = [];
    for (let i = 0; i < count; i++) {
      const x = (i / count) * this.width + Math.sin(i * 19.3) * 16;
      const h = 16 + (Math.sin(i * 31.7) * 0.5 + 0.5) * 28;
      const w = 24 + (Math.cos(i * 11.1) * 0.5 + 0.5) * 34;
      items.push({ x, h, w });
    }
    return items;
  }

  _generateStreetlights() {
    // Sparse, dim streetlights along the roadside
    return [
      { x: 210, flickerOffset: 0.0 },
      { x: 650, flickerOffset: 2.1 },
      { x: 1090, flickerOffset: 4.4 },
    ];
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    this.time += dt;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    this._renderSkyAndMoon(ctx);
    this._renderDistantSilhouettes(ctx);
    this._renderDenseForest(ctx);
    this._renderRoadsideVegetation(ctx);
    this._renderWetAsphalt(ctx);
    this._renderDistantHeadlights(ctx);
    this._renderStreetlights(ctx);
  }

  _renderSkyAndMoon(ctx) {
    const { width, horizonY } = this;

    // Deep midnight blue-grey sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#050811');
    skyGrad.addColorStop(0.55, '#0b1220');
    skyGrad.addColorStop(1, '#162030');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY + 30);

    // Faint moonlight halo
    const moonX = width * 0.78;
    const moonY = horizonY * 0.34;

    const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 170);
    halo.addColorStop(0, 'rgba(185, 204, 226, 0.16)');
    halo.addColorStop(0.35, 'rgba(110, 134, 164, 0.07)');
    halo.addColorStop(1, 'rgba(11, 18, 32, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 170, 0, Math.PI * 2);
    ctx.fill();

    // Faint obscured moon disc
    ctx.fillStyle = 'rgba(205, 218, 232, 0.28)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderDistantSilhouettes(ctx) {
    const baseY = this.horizonY + 14;

    // Distant ridge silhouette
    ctx.fillStyle = '#0e1522';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= this.width; x += 64) {
      const hill = Math.sin(x * 0.0045) * 18 + Math.cos(x * 0.011) * 9;
      ctx.lineTo(x, baseY - 26 - hill);
    }
    ctx.lineTo(this.width, baseY);
    ctx.closePath();
    ctx.fill();

    // Distant treeline silhouettes
    ctx.fillStyle = '#0b111c';
    for (const tree of this.distantTrees) {
      ctx.beginPath();
      ctx.moveTo(tree.x - tree.w * 0.5, baseY);
      ctx.lineTo(tree.x + tree.lean, baseY - tree.h);
      ctx.lineTo(tree.x + tree.w * 0.5, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }

  _renderDenseForest(ctx) {
    const baseY = this.roadTopY + 6;
    ctx.fillStyle = '#070b13';

    for (const tree of this.midForest) {
      // Trunk
      ctx.fillRect(tree.x - 2.5, baseY - tree.h * 0.35, 5, tree.h * 0.35);

      // Layered pine-like silhouette
      ctx.beginPath();
      ctx.moveTo(tree.x - tree.w, baseY - tree.h * 0.15);
      ctx.lineTo(tree.x + tree.lean, baseY - tree.h);
      ctx.lineTo(tree.x + tree.w, baseY - tree.h * 0.15);
      ctx.closePath();
      ctx.fill();
    }
  }

  _renderRoadsideVegetation(ctx) {
    const shoulderY = this.roadTopY + 4;
    ctx.fillStyle = '#0a1019';

    for (const bush of this.roadsideBrush) {
      ctx.beginPath();
      ctx.ellipse(bush.x, shoulderY, bush.w * 0.55, bush.h * 0.5, 0, Math.PI, 0);
      ctx.fill();
    }

    // Subtle dark grass blades along the asphalt edge
    ctx.strokeStyle = '#111a26';
    ctx.lineWidth = 1.5;
    for (let x = 12; x < this.width; x += 28) {
      const sway = Math.sin(this.time * 1.1 + x * 0.05) * 2.5;
      ctx.beginPath();
      ctx.moveTo(x, shoulderY + 2);
      ctx.lineTo(x + sway, shoulderY - 9 - (x % 5));
      ctx.stroke();
    }
  }

  _renderWetAsphalt(ctx) {
    const { width, roadTopY, roadBottomY } = this;
    const roadHeight = roadBottomY - roadTopY;

    // Wet asphalt base
    const roadGrad = ctx.createLinearGradient(0, roadTopY, 0, roadBottomY);
    roadGrad.addColorStop(0, '#101620');
    roadGrad.addColorStop(0.35, '#151c28');
    roadGrad.addColorStop(1, '#0b0f17');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, roadTopY, width, roadHeight);

    // Subtle wet sheen bands
    ctx.fillStyle = 'rgba(130, 155, 185, 0.035)';
    ctx.fillRect(0, roadTopY + roadHeight * 0.22, width, 18);
    ctx.fillRect(0, roadTopY + roadHeight * 0.62, width, 26);

    // Road shoulder line
    ctx.fillStyle = 'rgba(140, 156, 178, 0.14)';
    ctx.fillRect(0, roadTopY + 3, width, 2);

    // Faint dashed center line
    const centerY = roadTopY + roadHeight * 0.48;
    ctx.fillStyle = 'rgba(165, 176, 190, 0.16)';
    for (let x = 20; x < width; x += 96) {
      ctx.fillRect(x, centerY, 44, 3);
    }
  }

  _renderDistantHeadlights(ctx) {
    const roadCenterY = this.roadTopY + (this.roadBottomY - this.roadTopY) * 0.38;
    // Slow, eerie distant bus headlights swaying slightly along the horizon
    const progress = (this.time * 0.045) % 1;
    const x = 140 + progress * (this.width * 0.28);
    const y = roadCenterY + Math.sin(this.time * 1.8) * 1.2;
    const pulse = 0.75 + Math.sin(this.time * 3.1) * 0.15;

    for (const offset of [-10, 10]) {
      const hx = x + offset;

      // Soft headlight beam cone
      const beam = ctx.createRadialGradient(hx, y, 2, hx + 55, y + 8, 95);
      beam.addColorStop(0, `rgba(225, 232, 210, ${0.28 * pulse})`);
      beam.addColorStop(0.45, `rgba(170, 185, 195, ${0.09 * pulse})`);
      beam.addColorStop(1, 'rgba(16, 22, 32, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.ellipse(hx + 45, y + 6, 95, 26, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Distant headlight core
      ctx.fillStyle = `rgba(240, 244, 225, ${0.75 * pulse})`;
      ctx.beginPath();
      ctx.arc(hx, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderStreetlights(ctx) {
    const poleBaseY = this.roadTopY + 4;
    const poleHeight = 165;

    for (const light of this.streetlights) {
      const poleTopY = poleBaseY - poleHeight;

      // Subtle, unsettling flicker
      const flicker =
        0.82 +
        Math.sin(this.time * 2.3 + light.flickerOffset) * 0.08 +
        Math.sin(this.time * 13.7 + light.flickerOffset) * 0.04;

      // Pole
      ctx.strokeStyle = '#18212e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(light.x, poleBaseY);
      ctx.lineTo(light.x, poleTopY);
      ctx.lineTo(light.x + 22, poleTopY + 6);
      ctx.stroke();

      const bulbX = light.x + 22;
      const bulbY = poleTopY + 8;

      // Dim light cone
      const coneGrad = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY + 120, 175);
      coneGrad.addColorStop(0, `rgba(176, 196, 218, ${0.22 * flicker})`);
      coneGrad.addColorStop(0.45, `rgba(110, 132, 158, ${0.08 * flicker})`);
      coneGrad.addColorStop(1, 'rgba(16, 22, 32, 0)');

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(bulbX, bulbY);
      ctx.lineTo(bulbX - 115, poleBaseY + 110);
      ctx.lineTo(bulbX + 115, poleBaseY + 110);
      ctx.closePath();
      ctx.fill();

      // Wet asphalt reflection pool under each streetlight
      const poolGrad = ctx.createRadialGradient(
        bulbX,
        poleBaseY + 58,
        6,
        bulbX,
        poleBaseY + 58,
        95
      );
      poolGrad.addColorStop(0, `rgba(150, 175, 204, ${0.13 * flicker})`);
      poolGrad.addColorStop(1, 'rgba(16, 22, 32, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(bulbX, poleBaseY + 58, 95, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dim bulb
      ctx.fillStyle = `rgba(215, 228, 242, ${0.65 * flicker})`;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
