import assert from "node:assert/strict";
import { test } from "node:test";
import { MeshLambertMaterial } from "../../asset-workspace/demo-web/public/vendor/three.module.js";
import { createEntity3DVisual } from "../../asset-workspace/demo-web/public/entities3d.js";
import { updateWorldEntities } from "../../asset-workspace/demo-web/public/world-gen.js";

const material = new MeshLambertMaterial();
for (const kind of ["chr001", "chr002"]) {
  test(`${kind} bước theo chuyển động, dừng ở vật cản và giữ tư thế khi tạm dừng`, () => {
    const e = { id: 1, kind, x: 24, y: 24, tx: 90, ty: 24, speed: 16,
      action: "walk", animAcc: 0, stateTimer: 5 };
    const world = { mw: 8, mh: 3, entities: [e], blockedCells: new Set([10]),
      baseGrid: ["GGGGGGGG", "GGGGGGGG", "GGGGGGGG"], overGrid: [[], [], []] };
    const model = createEntity3DVisual(e, material);
    const [left, right] = model.root.children[0].children;
    const step = ms => {
      updateWorldEntities(world, ms);
      model.update(e, ms / 1000, 0, e.animAcc / 1000);
      return left.rotation.x;
    };
    const start = step(100);
    assert.ok(Math.abs(e.vx - 16) < 1e-6 && e.vy === 0);
    assert.notEqual(start, step(100));
    if (kind === "chr001") {
      // Hai mắt cá chuyển động ngược pha, góc đùi khác nhau do gập gối.
      const ankles = [left,right].map(thigh=>{
        const shin=thigh.children[0];
        return -shin.position.y*Math.sin(thigh.rotation.x)
          -shin.children[0].position.y*Math.sin(thigh.rotation.x+shin.rotation.x);
      });
      assert.ok(Math.abs(ankles[0])>0.001);
      assert.ok(Math.abs(ankles[0]+ankles[1])<1e-6);
    } else {
      assert.equal(left.rotation.x,-right.rotation.x);
    }
    for (let i = 0; i < 4; i++) step(100);
    assert.ok(e.x < 32);
    assert.equal(e.vx, 0);
    const stopped = left.rotation.x;
    assert.equal(step(0), stopped);
  });
}

for (const hz of [15, 60, 120]) {
  test(`Thanh Long liền 12 đốt khi đổi hướng ở ${hz} Hz`, () => {
    const e = { id: 3, kind: "crt003", altitude: 22, vx: 24, vy: 0 };
    const model = createEntity3DVisual(e, material);
    const segments = model.root.children.slice(0, 12);
    for (let i = 0; i <= 8 * hz; i++) {
      const t = i / hz;
      e.x = 32 * Math.sin(t * 0.75);
      e.y = -32 * Math.cos(t * 0.75);
      e.vx = 24 * Math.cos(t * 0.75);
      e.vy = 24 * Math.sin(t * 0.75);
      model.update(e, 1 / hz, 0, t);
      for (let j = 1; j < 12; j++) {
        const distance = segments[j].position.distanceTo(segments[j - 1].position);
        assert.ok(distance <= 0.321 && distance > 0.12, String(distance));
      }
    }
  });
}
