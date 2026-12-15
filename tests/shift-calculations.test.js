
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    clean,
    normalize,
    parseShift
} = require('../dist/shift-calculations.js');

test('A nappali műszak helyes feldolgozása', () => {
    assert.deepEqual(parseShift('08:00-16:00'), {
        start: 480,
        end: 960
    });
});

test('Az éjszakán átnyúló műszak helyes feldolgozása', () => {
    assert.deepEqual(parseShift('22:00-06:00'), {
        start: 1320,
        end: 1800
    });
});

test('A hibás műszakformátum elutasítása', () => {
    assert.equal(parseShift('25:00-06:00'), null);
});

test('A szöveg tisztítása működik', () => {
    assert.equal(clean('  Teszt   Elek  '), 'Teszt Elek');
});

test('A név normalizálása működik', () => {
    assert.equal(normalize('ÁRVÍZTŰRŐ TÜKÖRFÚRÓGÉP'),
                 'arvizturo tukorfurogep');
});
