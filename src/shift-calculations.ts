
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    clean,
    normalize,
    parseShift,
    calculateHours
} = require('../dist/shift-calculations.js');

// 1. Nappali műszak feldolgozása
test('A nappali műszak helyes feldolgozása', () => {
    assert.deepEqual(parseShift('08:00-16:00'), {
        start: 480,
        end: 960
    });
});

// 2. Éjszakán átnyúló műszak feldolgozása
test('Az éjszakán átnyúló műszak helyes feldolgozása', () => {
    assert.deepEqual(parseShift('22:00-06:00'), {
        start: 1320,
        end: 1800
    });
});

// 3. Hibás műszakformátum elutasítása
test('A hibás műszakformátum elutasítása', () => {
    assert.equal(parseShift('25:00-06:00'), null);
});

// 4. Szöveg tisztítása
test('A szöveg tisztítása működik', () => {
    assert.equal(clean('  Teszt   Elek  '), 'Teszt Elek');
});

// 5. Név normalizálása
test('A név normalizálása működik', () => {
    assert.equal(
        normalize('ÁRVÍZTŰRŐ TÜKÖRFÚRÓGÉP'),
        'arvizturo tukorfurogep'
    );
});

// 6. Normál dolgozó nappali műszakja
test('A normál dolgozó 08:00-16:00 műszakja 8 nappali óra', () => {
    const shift = parseShift('08:00-16:00');

    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, false), {
        dayHours: 8,
        nightHours: 0
    });
});

// 7. Diák nappali műszakja
test('A diák 08:00-16:00 műszakja 8 nappali óra', () => {
    const shift = parseShift('08:00-16:00');

    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, true), {
        dayHours: 8,
        nightHours: 0
    });
});

// 8. Éjszakai műszak
test('A 22:00-06:00 műszak 8 éjszakai óra normál dolgozónál', () => {
    const shift = parseShift('22:00-06:00');

    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, false), {
        dayHours: 0,
        nightHours: 8
    });
});
