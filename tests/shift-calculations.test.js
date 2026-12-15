
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    clean,
    normalize,
    isStudent,
    parseShift,
    calculateHours,
    calculatePay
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
    assert.equal(
        normalize('ÁRVÍZTŰRŐ TÜKÖRFÚRÓGÉP'),
        'arvizturo tukorfurogep'
    );
});

test('A diák felismerése működik', () => {
    assert.equal(
        isStudent('teszt1', ['Teszt1', 'Teszt4']),
        true
    );
});

test('A normál dolgozó nem minősül diáknak', () => {
    assert.equal(
        isStudent('Teszt2', ['Teszt1', 'Teszt4']),
        false
    );
});

test('A normál dolgozó 08:00-16:00 műszakja 8 nappali óra', () => {
    const shift = parseShift('08:00-16:00');
    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, false), {
        dayHours: 8,
        nightHours: 0
    });
});

test('A diák 08:00-16:00 műszakja 8 nappali óra', () => {
    const shift = parseShift('08:00-16:00');
    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, true), {
        dayHours: 8,
        nightHours: 0
    });
});

test('A 22:00-06:00 műszak 8 éjszakai óra', () => {
    const shift = parseShift('22:00-06:00');
    assert.ok(shift);

    assert.deepEqual(calculateHours(shift, false), {
        dayHours: 0,
        nightHours: 8
    });
});

test('A normál dolgozó nappali és éjszakai bére helyes', () => {
    assert.deepEqual(
        calculatePay(
            { dayHours: 8, nightHours: 2 },
            { day: 1600, night: 1700 }
        ),
        {
            dayPay: 12800,
            nightPay: 3400,
            totalPay: 16200
        }
    );
});

test('A diák nappali és éjszakai bére helyes', () => {
    assert.deepEqual(
        calculatePay(
            { dayHours: 8, nightHours: 2 },
            { day: 1850, night: 1950 }
        ),
        {
            dayPay: 14800,
            nightPay: 3900,
            totalPay: 18700
        }
    );
});
