import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRansomGlyphs,
  P5_FX_STORAGE_KEY,
  P5_SFX_STORAGE_KEY,
  resolveEffectiveP5Fx,
  wrapMenuIndex,
} from './p5MenuLogic';

test('buildRansomGlyphs returns deterministic stylized glyphs preserving every character', () => {
  const first = buildRansomGlyphs('Isi Form', { boxEvery: 4, maxBoxes: 2 });
  const second = buildRansomGlyphs('Isi Form', { boxEvery: 4, maxBoxes: 2 });
  assert.deepEqual(first, second);
  assert.equal(first.map((g) => g.char).join(''), 'Isi Form');
  assert.equal(first[0].variant, 'box-red');
  assert.equal(first[3].isSpace, true);
  assert.ok(first.filter((g) => g.variant !== 'plain').length <= 2);
  assert.ok(first.every((g) => g.rotateDeg >= -6 && g.rotateDeg <= 6));
});

test('wrapMenuIndex cycles cleanly forward and backward across menu items', () => {
  assert.equal(wrapMenuIndex(0, -1, 6), 5);
  assert.equal(wrapMenuIndex(5, 1, 6), 0);
  assert.equal(wrapMenuIndex(2, 1, 6), 3);
  assert.equal(wrapMenuIndex(0, 0, 0), -1);
  assert.equal(P5_SFX_STORAGE_KEY, 'diplomacia_id_p5_sfx_v1');
  assert.equal(P5_FX_STORAGE_KEY, 'diplomacia_id_p5_fx_v1');
});

test('resolveEffectiveP5Fx turns animations off during intro playback and respects user & system flags', () => {
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'waiting' }),
    false
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'playing' }),
    false
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'ready' }),
    true
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'done' }),
    true
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: false, introPhase: 'done' }),
    false
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: false, introPhase: 'ready' }),
    false
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'done', tabHidden: true }),
    false
  );
  assert.equal(
    resolveEffectiveP5Fx({ userFxEnabled: true, introPhase: 'done', prefersReduced: true }),
    false
  );
});
