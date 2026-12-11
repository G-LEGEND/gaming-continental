/**
 * Mini Militia Web Clone - Map, Environment & Collision Geometry
 * Supports multiple maps: Training, Urban Jungle, Christmas Arena
 */

class GameMap {
  constructor() {
    this.width = 2400;
    this.height = 1400;
    this.colliders = [];
    this.spawns = [];
    this.pickups = [];
    this.pickupRespawns = [];
    this.currentMapId = 1;
    this.initMap(1); // Default: Training
  }

  loadMap(mapId) {
    this.currentMapId = mapId;
    this.initMap(mapId);
  }

  initMap(mapId) {
    this.colliders = [];
    this.spawns = [];
    this.pickups = [];
    this.width = 2400;
    this.height = 1400;

    // Boundary borders (same for all maps)
    this.addBox(0, 0, this.width, 40, 'boundary');
    this.addBox(0, this.height - 50, this.width, 50, 'ground');
    this.addBox(0, 0, 40, this.height, 'boundary');
    this.addBox(this.width - 40, 0, 40, this.height, 'boundary');

    if (mapId === 1) {
      this.buildTrainingGrounds();
    } else if (mapId === 2) {
      this.buildUrbanJungle();
    } else if (mapId === 3) {
      this.buildChristmasArena();
    } else if (mapId === 4) {
      this.buildVolcanicForge();
    } else if (mapId === 5) {
      this.buildDesertRuins();
    } else if (mapId === 6) {
      this.buildSpaceStation();
    } else {
      this.buildTrainingGrounds();
    }

    this.spawnAllPickups();
  }

  // ==========================================
  // MAP 1: TRAINING GROUNDS (Current Default)
  // ==========================================
  buildTrainingGrounds() {
    this.addBox(1000, 720, 400, 35, 'metal');
    this.addBox(1000, 520, 30, 200, 'metal');
    this.addBox(1370, 520, 30, 200, 'metal');
    this.addBox(1060, 520, 280, 25, 'metal');

    this.addBox(240, 350, 340, 45, 'rock');
    this.addBox(700, 260, 300, 40, 'rock');
    this.addBox(1400, 260, 300, 40, 'rock');
    this.addBox(1820, 350, 340, 45, 'rock');

    this.addBox(160, 680, 280, 40, 'rock');
    this.addBox(560, 800, 320, 40, 'rock');
    this.addBox(1520, 800, 320, 40, 'rock');
    this.addBox(1960, 680, 280, 40, 'rock');

    this.addBox(420, 1080, 600, 45, 'rock');
    this.addBox(1380, 1080, 600, 45, 'rock');
    this.addBox(1000, 1140, 400, 40, 'metal');

    this.addBox(740, 640, 35, 160, 'rock');
    this.addBox(1620, 640, 35, 160, 'rock');

    this.spawns = [
      { x: 300, y: 300 }, { x: 800, y: 210 }, { x: 1550, y: 210 }, { x: 1980, y: 300 },
      { x: 260, y: 630 }, { x: 1200, y: 470 }, { x: 1200, y: 670 },
      { x: 700, y: 750 }, { x: 1700, y: 750 },
      { x: 600, y: 1030 }, { x: 1800, y: 1030 }, { x: 1200, y: 1090 }
    ];

    this.pickupDefinitions = [
      { x: 850, y: 220, type: 'weapon', weaponId: 'SNIPER' },
      { x: 1550, y: 220, type: 'weapon', weaponId: 'SNIPER' },
      { x: 1200, y: 480, type: 'weapon', weaponId: 'ROCKET' },
      { x: 1200, y: 685, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 380, y: 310, type: 'weapon', weaponId: 'M4' },
      { x: 2020, y: 310, type: 'weapon', weaponId: 'M4' },
      { x: 280, y: 640, type: 'weapon', weaponId: 'UZI' },
      { x: 2120, y: 640, type: 'weapon', weaponId: 'UZI' },
      { x: 720, y: 760, type: 'health', heal: 60 },
      { x: 1680, y: 760, type: 'health', heal: 60 },
      { x: 1200, y: 1100, type: 'health', heal: 100 },
      { x: 1200, y: 90, type: 'health', heal: 50 }
    ];
  }

  // ==========================================
  // MAP 2: URBAN JUNGLE (City Blocks)
  // ==========================================
  buildUrbanJungle() {
    // Tall central tower
    this.addBox(1000, 200, 400, 600, 'metal');  // Main tower body
    this.addBox(950, 150, 500, 60, 'metal');    // Roof
    this.addBox(1080, 100, 240, 50, 'metal');   // Antenna base

    // Left buildings
    this.addBox(100, 400, 300, 800, 'rock');    // Left tower
    this.addBox(150, 350, 200, 50, 'rock');     // Left roof
    this.addBox(450, 700, 250, 500, 'metal');   // Left midrise
    this.addBox(450, 650, 250, 50, 'metal');    // Left midrise roof

    // Right buildings
    this.addBox(2000, 400, 300, 800, 'rock');   // Right tower
    this.addBox(2050, 350, 200, 50, 'rock');    // Right roof
    this.addBox(1700, 700, 250, 500, 'metal');  // Right midrise
    this.addBox(1700, 650, 250, 50, 'metal');   // Right midrise roof

    // Sky bridges between towers
    this.addBox(400, 500, 250, 30, 'metal');    // Left bridge to center
    this.addBox(1750, 500, 250, 30, 'metal');   // Center to right bridge
    this.addBox(1400, 350, 300, 30, 'metal');   // Top bridge

    // Mid platforms for cover
    this.addBox(750, 900, 150, 30, 'metal');
    this.addBox(1500, 900, 150, 30, 'metal');
    this.addBox(1100, 1050, 200, 30, 'metal');

    this.spawns = [
      { x: 250, y: 350 }, { x: 1200, y: 100 }, { x: 2150, y: 350 },
      { x: 500, y: 650 }, { x: 1900, y: 650 },
      { x: 1200, y: 450 }, { x: 1200, y: 300 },
      { x: 800, y: 850 }, { x: 1600, y: 850 },
      { x: 1200, y: 1000 }
    ];

    this.pickupDefinitions = [
      { x: 1200, y: 250, type: 'weapon', weaponId: 'SNIPER' },
      { x: 250, y: 300, type: 'weapon', weaponId: 'M4' },
      { x: 2150, y: 300, type: 'weapon', weaponId: 'M4' },
      { x: 500, y: 600, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 1900, y: 600, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 1200, y: 700, type: 'weapon', weaponId: 'ROCKET' },
      { x: 800, y: 880, type: 'weapon', weaponId: 'UZI' },
      { x: 1600, y: 880, type: 'weapon', weaponId: 'UZI' },
      { x: 1200, y: 950, type: 'health', heal: 60 },
      { x: 400, y: 1200, type: 'health', heal: 50 },
      { x: 2000, y: 1200, type: 'health', heal: 50 },
      { x: 1200, y: 200, type: 'health', heal: 100 }
    ];
  }

  // ==========================================
  // MAP 3: CHRISTMAS ARENA (Snowy/Festive)
  // ==========================================
  buildChristmasArena() {
    // Central Christmas tree base (stacked pyramid)
    this.addBox(1050, 800, 300, 40, 'snow');   // Bottom tier
    this.addBox(1100, 700, 200, 40, 'snow');   // Middle tier
    this.addBox(1150, 600, 100, 40, 'snow');   // Top tier
    this.addBox(1180, 540, 40, 60, 'snow');    // Star perch

    // Giant gift boxes (platforms)
    this.addBox(200, 900, 200, 200, 'snow');   // Left big gift
    this.addBox(300, 850, 150, 50, 'snow');    // Ribbon platform
    this.addBox(2000, 900, 200, 200, 'snow');  // Right big gift
    this.addBox(2050, 850, 150, 50, 'snow');   // Ribbon platform

    // Snowy ice platforms
    this.addBox(500, 500, 250, 40, 'snow');
    this.addBox(1650, 500, 250, 40, 'snow');
    this.addBox(700, 300, 200, 40, 'snow');
    this.addBox(1500, 300, 200, 40, 'snow');

    // Candy cane pillars
    this.addBox(750, 700, 30, 200, 'snow');
    this.addBox(1620, 700, 30, 200, 'snow');

    // Frozen ice bridge
    this.addBox(900, 1000, 600, 40, 'snow');
    this.addBox(400, 1050, 300, 40, 'snow');
    this.addBox(1700, 1050, 300, 40, 'snow');

    // Snow mounds / mounds of gifts
    this.addBox(100, 1200, 300, 100, 'snow');
    this.addBox(2000, 1200, 300, 100, 'snow');

    this.spawns = [
      { x: 300, y: 800 }, { x: 2100, y: 800 },
      { x: 1200, y: 500 }, { x: 600, y: 450 },
      { x: 1800, y: 450 }, { x: 800, y: 250 },
      { x: 1600, y: 250 }, { x: 1200, y: 750 },
      { x: 500, y: 950 }, { x: 1900, y: 950 },
      { x: 1200, y: 1000 }, { x: 1200, y: 100 }
    ];

    this.pickupDefinitions = [
      { x: 1200, y: 500, type: 'weapon', weaponId: 'SNIPER' },
      { x: 600, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 1800, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 850, y: 250, type: 'weapon', weaponId: 'ROCKET' },
      { x: 1550, y: 250, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 300, y: 800, type: 'weapon', weaponId: 'UZI' },
      { x: 2100, y: 800, type: 'weapon', weaponId: 'UZI' },
      { x: 1200, y: 950, type: 'health', heal: 60 },
      { x: 500, y: 1000, type: 'health', heal: 50 },
      { x: 1900, y: 1000, type: 'health', heal: 50 },
      { x: 1200, y: 300, type: 'health', heal: 100 }
    ];
  }

  // ==========================================
  // MAP 4: VOLCANIC FORGE
  // ==========================================
  buildVolcanicForge() {
    // Central lava pit edges
    this.addBox(800, 1100, 800, 40, 'volcanic');   // Lava bridge
    this.addBox(400, 1200, 400, 40, 'volcanic');   // Left lava bank
    this.addBox(1600, 1200, 400, 40, 'volcanic');  // Right lava bank

    // Obsidian pillars
    this.addBox(200, 600, 250, 800, 'volcanic');
    this.addBox(1950, 600, 250, 800, 'volcanic');

    // Floating volcanic rocks
    this.addBox(600, 500, 300, 40, 'volcanic');
    this.addBox(1500, 500, 300, 40, 'volcanic');
    this.addBox(1000, 300, 400, 40, 'volcanic');

    // Mid-tier forge platforms
    this.addBox(300, 800, 200, 40, 'metal');
    this.addBox(1900, 800, 200, 40, 'metal');
    this.addBox(900, 800, 600, 40, 'metal');

    // Bridge over lava
    this.addBox(1000, 950, 400, 30, 'metal');

    this.spawns = [
      { x: 300, y: 500 }, { x: 2100, y: 500 },
      { x: 750, y: 450 }, { x: 1650, y: 450 },
      { x: 1200, y: 250 }, { x: 400, y: 750 },
      { x: 2000, y: 750 }, { x: 1200, y: 750 },
      { x: 1200, y: 1000 }, { x: 600, y: 1050 },
      { x: 1800, y: 1050 }
    ];

    this.pickupDefinitions = [
      { x: 1200, y: 250, type: 'weapon', weaponId: 'SNIPER' },
      { x: 350, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 2050, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 750, y: 450, type: 'weapon', weaponId: 'ROCKET' },
      { x: 1650, y: 450, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 1200, y: 750, type: 'weapon', weaponId: 'UZI' },
      { x: 1200, y: 1050, type: 'health', heal: 60 },
      { x: 600, y: 950, type: 'health', heal: 50 },
      { x: 1800, y: 950, type: 'health', heal: 50 },
      { x: 1200, y: 400, type: 'health', heal: 100 }
    ];
  }

  // ==========================================
  // MAP 5: DESERT RUINS
  // ==========================================
  buildDesertRuins() {
    // Sand dunes
    this.addBox(100, 1000, 600, 400, 'sand');
    this.addBox(1700, 1000, 600, 400, 'sand');

    // Sandstone platforms (stepped)
    this.addBox(400, 700, 400, 40, 'sand');
    this.addBox(1600, 700, 400, 40, 'sand');
    this.addBox(700, 500, 500, 40, 'sand');
    this.addBox(1200, 500, 500, 40, 'sand');

    // Pyramid step at center
    this.addBox(1000, 800, 400, 60, 'sand');
    this.addBox(1100, 700, 200, 60, 'sand');
    this.addBox(1150, 600, 100, 60, 'sand');

    // Ruined columns
    this.addBox(600, 400, 40, 300, 'sand');
    this.addBox(1760, 400, 40, 300, 'sand');

    // Temple ruins
    this.addBox(850, 250, 700, 50, 'sand');
    this.addBox(900, 100, 60, 200, 'sand');
    this.addBox(1500, 100, 60, 200, 'sand');
    this.addBox(900, 200, 600, 20, 'sand');

    this.spawns = [
      { x: 300, y: 900 }, { x: 2100, y: 900 },
      { x: 600, y: 650 }, { x: 1800, y: 650 },
      { x: 1200, y: 750 }, { x: 900, y: 450 },
      { x: 1500, y: 450 }, { x: 1200, y: 500 },
      { x: 1200, y: 200 }, { x: 900, y: 650 },
      { x: 1500, y: 650 }
    ];

    this.pickupDefinitions = [
      { x: 1200, y: 200, type: 'weapon', weaponId: 'SNIPER' },
      { x: 500, y: 650, type: 'weapon', weaponId: 'M4' },
      { x: 1900, y: 650, type: 'weapon', weaponId: 'M4' },
      { x: 1200, y: 550, type: 'weapon', weaponId: 'ROCKET' },
      { x: 750, y: 450, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 1650, y: 450, type: 'weapon', weaponId: 'UZI' },
      { x: 1200, y: 900, type: 'health', heal: 60 },
      { x: 300, y: 900, type: 'health', heal: 50 },
      { x: 2100, y: 900, type: 'health', heal: 50 },
      { x: 1200, y: 650, type: 'health', heal: 100 }
    ];
  }

  // ==========================================
  // MAP 6: SPACE STATION
  // ==========================================
  buildSpaceStation() {
    // Central hub
    this.addBox(900, 400, 600, 40, 'space');
    this.addBox(900, 800, 600, 40, 'space');
    this.addBox(950, 350, 500, 20, 'space');
    this.addBox(950, 850, 500, 20, 'space');

    // Zero-G floating platforms
    this.addBox(300, 500, 300, 30, 'space');
    this.addBox(1800, 500, 300, 30, 'space');
    this.addBox(500, 700, 250, 30, 'space');
    this.addBox(1650, 700, 250, 30, 'space');
    this.addBox(700, 250, 200, 30, 'space');
    this.addBox(1500, 250, 200, 30, 'space');

    // Space station corridors
    this.addBox(40, 900, 600, 40, 'space');
    this.addBox(1760, 900, 600, 40, 'space');
    this.addBox(40, 1200, 800, 40, 'space');
    this.addBox(1560, 1200, 800, 40, 'space');

    // Control panels (small)
    this.addBox(1200, 600, 40, 100, 'space');
    this.addBox(1000, 600, 40, 100, 'space');

    this.spawns = [
      { x: 300, y: 400 }, { x: 2100, y: 400 },
      { x: 500, y: 600 }, { x: 1900, y: 600 },
      { x: 1200, y: 350 }, { x: 1200, y: 850 },
      { x: 800, y: 200 }, { x: 1600, y: 200 },
      { x: 400, y: 850 }, { x: 2000, y: 850 },
      { x: 1200, y: 700 }
    ];

    this.pickupDefinitions = [
      { x: 1200, y: 350, type: 'weapon', weaponId: 'SNIPER' },
      { x: 400, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 2000, y: 450, type: 'weapon', weaponId: 'M4' },
      { x: 800, y: 200, type: 'weapon', weaponId: 'ROCKET' },
      { x: 1600, y: 200, type: 'weapon', weaponId: 'SHOTGUN' },
      { x: 1200, y: 850, type: 'weapon', weaponId: 'UZI' },
      { x: 1200, y: 500, type: 'health', heal: 60 },
      { x: 500, y: 650, type: 'health', heal: 50 },
      { x: 1900, y: 650, type: 'health', heal: 50 },
      { x: 1200, y: 250, type: 'health', heal: 100 }
    ];
  }

  addBox(x, y, w, h, material = 'rock') {
    this.colliders.push({ x, y, w, h, material });
  }

  spawnAllPickups() {
    this.pickups = [];
    for (const def of this.pickupDefinitions) {
      this.pickups.push({
        ...def,
        id: Math.random().toString(36).substr(2, 9),
        active: true,
        respawnTimer: 0,
        bobOffset: Math.random() * Math.PI * 2
      });
    }
  }

  update(dt) {
    for (const p of this.pickups) {
      p.bobOffset += dt * 3;
      if (!p.active) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.active = true;
        }
      }
    }
  }

  getValidSpawn() {
    const idx = Math.floor(Math.random() * this.spawns.length);
    return { ...this.spawns[idx] };
  }

  raycast(x1, y1, x2, y2) {
    let closestHit = null;
    let minDistance = Infinity;
    for (const box of this.colliders) {
      const hit = this.intersectRayBox(x1, y1, x2, y2, box);
      if (hit && hit.dist < minDistance) {
        minDistance = hit.dist;
        closestHit = hit;
      }
    }
    return closestHit;
  }

  intersectRayBox(x1, y1, x2, y2, box) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let tmin = 0, tmax = 1, normalX = 0, normalY = 0;
    if (Math.abs(dx) > 1e-6) {
      let t1 = (box.x - x1) / dx;
      let t2 = (box.x + box.w - x1) / dx;
      let nx = -1;
      if (t1 > t2) { [t1, t2] = [t2, t1]; nx = 1; }
      if (t1 > tmin) { tmin = t1; normalX = nx; normalY = 0; }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    } else {
      if (x1 < box.x || x1 > box.x + box.w) return null;
    }
    if (Math.abs(dy) > 1e-6) {
      let t1 = (box.y - y1) / dy;
      let t2 = (box.y + box.h - y1) / dy;
      let ny = -1;
      if (t1 > t2) { [t1, t2] = [t2, t1]; ny = 1; }
      if (t1 > tmin) { tmin = t1; normalX = 0; normalY = ny; }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    } else {
      if (y1 < box.y || y1 > box.y + box.h) return null;
    }
    if (tmin >= 0 && tmin <= 1) {
      return { x: x1 + dx * tmin, y: y1 + dy * tmin, normalX, normalY, dist: tmin };
    }
    return null;
  }

  circleCollide(cx, cy, radius) {
    let bestResult = null;
    let maxOverlap = 0;
    for (const box of this.colliders) {
      const nearestX = Math.max(box.x, Math.min(cx, box.x + box.w));
      const nearestY = Math.max(box.y, Math.min(cy, box.y + box.h));
      const distX = cx - nearestX;
      const distY = cy - nearestY;
      const distSq = distX * distX + distY * distY;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        let normalX = 0, normalY = -1, overlap = radius;
        if (dist > 1e-5) {
          normalX = distX / dist;
          normalY = distY / dist;
          overlap = radius - dist;
        } else {
          const left = cx - box.x, right = box.x + box.w - cx;
          const top = cy - box.y, bottom = box.y + box.h - cy;
          const minEdge = Math.min(left, right, top, bottom);
          if (minEdge === left) { normalX = -1; normalY = 0; overlap = left + radius; }
          else if (minEdge === right) { normalX = 1; normalY = 0; overlap = right + radius; }
          else if (minEdge === top) { normalX = 0; normalY = -1; overlap = top + radius; }
          else { normalX = 0; normalY = 1; overlap = bottom + radius; }
        }
        if (overlap > maxOverlap) {
          maxOverlap = overlap;
          bestResult = { x: cx + normalX * overlap, y: cy + normalY * overlap, normalX, normalY, overlap, box };
        }
      }
    }
    return bestResult;
  }

  draw(ctx, camera) {
    const zoom = camera.zoom || 1;

    // Background gradient (different per map)
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (this.currentMapId === 1) {
      bgGrad.addColorStop(0, '#16221c');
      bgGrad.addColorStop(0.4, '#1c2822');
      bgGrad.addColorStop(1, '#0e1410');
    } else if (this.currentMapId === 2) {
      bgGrad.addColorStop(0, '#1a1e2a');
      bgGrad.addColorStop(0.4, '#252b3a');
      bgGrad.addColorStop(1, '#10121a');
    } else if (this.currentMapId === 3) {
      bgGrad.addColorStop(0, '#1a2a3a');
      bgGrad.addColorStop(0.4, '#223a50');
      bgGrad.addColorStop(1, '#0a1520');
    } else if (this.currentMapId === 4) {
      bgGrad.addColorStop(0, '#2a0a0a');
      bgGrad.addColorStop(0.4, '#3a1010');
      bgGrad.addColorStop(1, '#1a0505');
    } else if (this.currentMapId === 5) {
      bgGrad.addColorStop(0, '#5a4020');
      bgGrad.addColorStop(0.4, '#7a5a30');
      bgGrad.addColorStop(1, '#3a2810');
    } else if (this.currentMapId === 6) {
      bgGrad.addColorStop(0, '#0a0a1a');
      bgGrad.addColorStop(0.4, '#101020');
      bgGrad.addColorStop(1, '#050510');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Grid pattern
    ctx.strokeStyle = 'rgba(75, 115, 85, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 100) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 100) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke();
    }

    // Draw colliders
    for (const b of this.colliders) {
      if (b.x + b.w < camera.x || b.x > camera.x + (camera.w / zoom) ||
          b.y + b.h < camera.y || b.y > camera.y + (camera.h / zoom)) continue;

      if (b.material === 'rock') {
        ctx.fillStyle = '#2f3d32'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#1b241c'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#527943'; ctx.fillRect(b.x, b.y, b.w, 6);
        ctx.fillStyle = '#6b9c56';
        for (let gx = b.x + 4; gx < b.x + b.w - 4; gx += 10) {
          ctx.beginPath(); ctx.moveTo(gx, b.y); ctx.lineTo(gx + 3, b.y - 4); ctx.lineTo(gx + 6, b.y); ctx.fill();
        }
      } else if (b.material === 'metal') {
        ctx.fillStyle = '#40494d'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#23292c'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.save();
        ctx.beginPath(); ctx.rect(b.x, b.y, b.w, 6); ctx.clip();
        ctx.fillStyle = '#fadb14'; ctx.fillRect(b.x, b.y, b.w, 6);
        ctx.fillStyle = '#141414';
        for (let sx = b.x; sx < b.x + b.w; sx += 14) {
          ctx.beginPath(); ctx.moveTo(sx, b.y); ctx.lineTo(sx + 7, b.y); ctx.lineTo(sx, b.y + 6); ctx.fill();
        }
        ctx.restore();
      } else if (b.material === 'snow') {
        ctx.fillStyle = '#e8f0f8'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#b8cce0'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x, b.y, b.w, 4);
        ctx.fillStyle = '#c8dce8';
        for (let ix = b.x + 10; ix < b.x + b.w - 10; ix += 25) {
          ctx.beginPath();
          ctx.moveTo(ix, b.y + b.h);
          ctx.lineTo(ix + 4, b.y + b.h + 8);
          ctx.lineTo(ix + 8, b.y + b.h);
          ctx.fill();
        }
      } else if (b.material === 'volcanic') {
        ctx.fillStyle = '#1a0a0a'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#ff4500'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#ff6a20'; ctx.fillRect(b.x, b.y, b.w, 4);
        ctx.fillStyle = 'rgba(255, 100, 20, 0.6)';
        for (let gx = b.x + 5; gx < b.x + b.w - 5; gx += 30) {
          ctx.fillRect(gx, b.y + 8, 20, 3);
        }
      } else if (b.material === 'sand') {
        ctx.fillStyle = '#d4a860'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#e8c890'; ctx.fillRect(b.x, b.y, b.w, 6);
        ctx.fillStyle = '#c49850';
        for (let gx = b.x + 10; gx < b.x + b.w - 10; gx += 20) {
          ctx.fillRect(gx, b.y + b.h - 4, 10, 4);
        }
      } else if (b.material === 'space') {
        ctx.fillStyle = '#2a2a3a'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#00d4ff'; ctx.fillRect(b.x, b.y, b.w, 3);
        ctx.fillStyle = 'rgba(0, 212, 255, 0.4)';
        for (let gx = b.x + 15; gx < b.x + b.w - 15; gx += 40) {
          ctx.fillRect(gx, b.y + 6, 10, 2);
        }
      } else {
        ctx.fillStyle = '#151c17'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#2b3a30'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
      }
    }

    // Draw pickups (same as before)
    for (const p of this.pickups) {
      if (!p.active) continue;
      const bobY = p.y + Math.sin(p.bobOffset) * 4;
      if (p.type === 'health') {
        ctx.save(); ctx.translate(p.x, bobY);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 14, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f0f0f0'; ctx.fillRect(-12, -10, 24, 20);
        ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 1.5; ctx.strokeRect(-12, -10, 24, 20);
        ctx.fillStyle = '#ff4d4f'; ctx.fillRect(-8, -3, 16, 6); ctx.fillRect(-3, -8, 6, 16);
        ctx.strokeStyle = 'rgba(255, 77, 79, 0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (p.type === 'weapon') {
        ctx.save(); ctx.translate(p.x, bobY);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 16, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3f4f3c'; ctx.fillRect(-18, -12, 36, 24);
        ctx.strokeStyle = '#ffc069'; ctx.lineWidth = 1.8; ctx.strokeRect(-18, -12, 36, 24);
        ctx.font = 'bold 9px monospace'; ctx.fillStyle = '#ffec3d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.weaponId, 0, 0);
        ctx.strokeStyle = 'rgba(255, 214, 102, 0.45)'; ctx.lineWidth = 1.5; ctx.strokeRect(-21, -15, 42, 30);
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

window.GameMap = GameMap;
