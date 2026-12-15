function main(workbook: ExcelScript.Workbook) {

    const CONFIG = {
        sourceSheet: "beosztas",
        outputSheet: "beosztas_Napló",
        sourceRange: "A1:N70",

        people: [
            "Teszt1",
            "Teszt2",
            "Teszt3",
            "Teszt4",
            "Teszt5",
            "Teszt6"
        ],

        students: ["Teszt1", "Teszt4"],

        rates: {
            student: { day: 1850, night: 1950 },
            normal: { day: 1600, night: 1700 }
        },

        colors: {
            navy: "#17365D",
            white: "#FFFFFF",
            student: "#FFF0C2",
            normal: "#E9EEF4"
        }
    };

    const source = workbook.getWorksheet(CONFIG.sourceSheet);

    if (!source) {
        throw new Error("Nem található a beosztas munkalap.");
    }

    let output = workbook.getWorksheet(CONFIG.outputSheet);

    if (!output) {
        output = workbook.addWorksheet(CONFIG.outputSheet);
    }

    const clean = (value: string): string =>
        String(value ?? "")
            .replace(/\u00A0/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    const normalize = (value: string): string =>
        clean(value)
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const isStudent = (person: string): boolean =>
        CONFIG.students.some(
            name => normalize(name) === normalize(person)
        );

    const canonicalPerson = (value: string): string | null => {
        return CONFIG.people.find(
            person => normalize(person) === normalize(value)
        ) ?? null;
    };

    const parseNumber = (
        value: string | number | boolean
    ): number | null => {
        if (typeof value === "number") {
            return Number.isFinite(value) ? value : null;
        }

        const text = clean(String(value)).replace(",", ".");

        if (!text) return null;

        const number = Number(text);

        return Number.isFinite(number) ? number : null;
    };

    const parseShift = (
        value: string
    ): { start: number; end: number } | null => {

        const match = clean(value).match(
            /^(\d{1,2}):(\d{2})\s*[-:]\s*(\d{1,2}):(\d{2})$/
        );

        if (!match) return null;

        const startHour = Number(match[1]);
        const startMinute = Number(match[2]);
        const endHour = Number(match[3]);
        const endMinute = Number(match[4]);

        if (
            startHour > 23 ||
            endHour > 23 ||
            startMinute > 59 ||
            endMinute > 59
        ) {
            return null;
        }

        const start = startHour * 60 + startMinute;
        let end = endHour * 60 + endMinute;

        if (end <= start) end += 1440;

        return { start, end };
    };

    const extractPeople = (value: string): string[] => {
        const parts = clean(value).split(
            /\s*(?:,|;|\/|\+|\bésés\b|\bés\b|\band\b)\s*/i
        );

        const result: string[] = [];

        for (const part of parts) {
            const person = canonicalPerson(part);

            if (person && !result.includes(person)) {
                result.push(person);
            }
        }

        return result;
    };

    const round2 = (value: number): number =>
        Math.round(value * 100) / 100;

    const dateSort = (value: string): number => {
        const parts = clean(value)
            .replace(/[/-]/g, ".")
            .split(".");

        if (parts.length !== 3) return 999999999999;

        const [year, month, day] = parts.map(part => Number(part));

        if (
            !Number.isFinite(year) ||
            !Number.isFinite(month) ||
            !Number.isFinite(day)
        ) {
            return 999999999999;
        }

        return year * 10000 + month * 100 + day;
    };

    const getRates = (person: string) =>
        isStudent(person)
            ? CONFIG.rates.student
            : CONFIG.rates.normal;

    type ResultRow = [
        string,
        string,
        string,
        string,
        number,
        number,
        number,
        number,
        number,
        number
    ];

    const values = source.getRange(CONFIG.sourceRange).getValues();
    const texts = source.getRange(CONFIG.sourceRange).getTexts();

    const rows: ResultRow[] = [];
    let currentDate = "";

    for (let r = 0; r < texts.length; r++) {

        const dateText = clean(texts[r][0]);

        if (dateText) currentDate = dateText;
        if (!currentDate) continue;

        for (let c = 0; c < 14; c++) {

            const shiftText = clean(texts[r][c]);
            const shift = parseShift(shiftText);

            if (!shift) continue;

            let hours = c + 2 < 14
                ? parseNumber(values[r][c + 1])
                : null;

            let personText = c + 2 < 14
                ? clean(texts[r][c + 2])
                : "";

            if (
                hours === null ||
                extractPeople(personText).length === 0
            ) {
                if (r + 1 < texts.length) {

                    const nextHours = parseNumber(
                        values[r + 1][c + 1]
                    );

                    const nextPerson = clean(
                        texts[r + 1][c + 2]
                    );

                    if (
                        nextHours !== null &&
                        extractPeople(nextPerson).length > 0
                    ) {
                        hours = nextHours;
                        personText = nextPerson;
                    }
                }
            }

            if (hours === null) continue;

            const people = extractPeople(personText);

            for (const person of people) {

                const student = isStudent(person);
                const dayStart = student ? 480 : 360;
                const dayEnd = student ? 1200 : 1320;

                const totalMinutes = shift.end - shift.start;

                let daytimeMinutes = Math.max(
                    0,
                    Math.min(shift.end, dayEnd) -
                    Math.max(shift.start, dayStart)
                );

                if (shift.end > 1440) {

                    const secondStart = shift.start - 1440;
                    const secondEnd = shift.end - 1440;

                    daytimeMinutes += Math.max(
                        0,
                        Math.min(secondEnd, dayEnd) -
                        Math.max(secondStart, dayStart)
                    );
                }

                daytimeMinutes = Math.min(
                    daytimeMinutes,
                    totalMinutes
                );

                const dayHours = round2(daytimeMinutes / 60);
                const nightHours = round2(
                    (totalMinutes - daytimeMinutes) / 60
                );

                const rates = getRates(person);

                const dayPay = Math.round(dayHours * rates.day);
                const nightPay = Math.round(nightHours * rates.night);

                rows.push([
                    currentDate,
                    person,
                    shiftText,
                    student ? "Diák" : "Normál",
                    dayHours,
                    nightHours,
                    round2(hours),
                    dayPay,
                    nightPay,
                    dayPay + nightPay
                ]);
            }
        }
    }

    const unique = new Map<string, ResultRow>();

    for (const row of rows) {
        const key = [
            row[0],
            row[1],
            row[2],
            row[6]
        ].join("|");

        if (!unique.has(key)) unique.set(key, row);
    }

    const result = Array.from(unique.values());

    result.sort((a, b) => {

        const dateDifference = dateSort(a[0]) - dateSort(b[0]);

        if (dateDifference !== 0) return dateDifference;

        const aShift = parseShift(a[2])?.start ?? 999999;
        const bShift = parseShift(b[2])?.start ?? 999999;

        if (aShift !== bShift) return aShift - bShift;

        return a[1].localeCompare(b[1], "hu");
    });

    type EmployeeTotal = {
        day: number;
        night: number;
        hours: number;
        dayPay: number;
        nightPay: number;
        totalPay: number;
    };

    const totals: Record<string, EmployeeTotal> = {};

    for (const person of CONFIG.people) {
        totals[person] = {
            day: 0,
            night: 0,
            hours: 0,
            dayPay: 0,
            nightPay: 0,
            totalPay: 0
        };
    }

    for (const row of result) {

        const total = totals[row[1]];

        total.day += row[4];
        total.night += row[5];
        total.hours += row[6];
        total.dayPay += row[7];
        total.nightPay += row[8];
        total.totalPay += row[9];
    }

    for (const table of output.getTables()) {
        table.delete();
    }

    const oldRange = output.getUsedRange();

    if (oldRange) {
        oldRange.unmerge();
        oldRange.clear(ExcelScript.ClearApplyTo.all);
    }

    output.setShowGridlines(false);

    const C = CONFIG.colors;

    const logHeaders = [
        "Dátum",
        "Név",
        "Műszak",
        "Típus",
        "Nappali óra",
        "Éjszakai óra",
        "Összes óra",
        "Nappali bér (Ft)",
        "Éjszakai bér (Ft)",
        "Fizetés (Ft)"
    ];

    const logData: (string | number | boolean)[][] = [
        logHeaders
    ];

    for (const row of result) {
        logData.push([...row]);
    }

    output.getRangeByIndexes(
        0, 0, logData.length, 10
    ).setValues(logData);

    const summary: (string | number | boolean)[][] = [[
        "Név",
        "Típus",
        "Nappali óra",
        "Éjszakai óra",
        "Összes óra",
        "Nappali bér (Ft)",
        "Éjszakai bér (Ft)",
        "Teljes fizetés (Ft)"
    ]];

    for (const person of CONFIG.people) {

        const t = totals[person];

        summary.push([
            person,
            isStudent(person) ? "Diák" : "Normál",
            round2(t.day),
            round2(t.night),
            round2(t.hours),
            t.dayPay,
            t.nightPay,
            t.totalPay
        ]);
    }

    const grandTotal = {
        day: 0,
        night: 0,
        hours: 0,
        dayPay: 0,
        nightPay: 0,
        totalPay: 0
    };

    for (const person of CONFIG.people) {
        const t = totals[person];

        grandTotal.day += t.day;
        grandTotal.night += t.night;
        grandTotal.hours += t.hours;
        grandTotal.dayPay += t.dayPay;
        grandTotal.nightPay += t.nightPay;
        grandTotal.totalPay += t.totalPay;
    }

    summary.push([
        "MINDÖSSZESEN",
        "",
        round2(grandTotal.day),
        round2(grandTotal.night),
        round2(grandTotal.hours),
        grandTotal.dayPay,
        grandTotal.nightPay,
        grandTotal.totalPay
    ]);

    output.getRangeByIndexes(
        0, 11, summary.length, 8
    ).setValues(summary);

    output.getRange("U1:W3").setValues([
        ["BÉREZÉSI RENDSZER", "NAPPALI", "ÉJSZAKAI"],
        ["Diák", CONFIG.rates.student.day, CONFIG.rates.student.night],
        ["Normál", CONFIG.rates.normal.day, CONFIG.rates.normal.night]
    ]);

    for (const address of ["A1:J1", "L1:S1", "U1:W1"]) {

        const range = output.getRange(address);

        range.getFormat().getFill().setColor(C.navy);
        range.getFormat().getFont().setColor(C.white);
        range.getFormat().getFont().setBold(true);
        range.getFormat().setVerticalAlignment(
            ExcelScript.VerticalAlignment.center
        );
    }

    output.getRange("A1:J1").getFormat().setRowHeight(32);
    output.getRange("L1:S1").getFormat().setRowHeight(32);

    for (let i = 0; i < result.length; i++) {

        const rowNumber = i + 2;
        const person = result[i][1];

        const rowRange = output.getRange(
            `A${rowNumber}:J${rowNumber}`
        );

        rowRange.getFormat().getFill().setColor(
            isStudent(person) ? C.student : C.normal
        );

        rowRange.getFormat().getFont().setColor(
            isStudent(person) ? "#805500" : C.navy
        );
    }

    for (let i = 0; i < CONFIG.people.length; i++) {

        const rowNumber = i + 2;

        const range = output.getRange(
            `L${rowNumber}:S${rowNumber}`
        );

        range.getFormat().getFill().setColor(
            isStudent(CONFIG.people[i]) ? C.student : C.normal
        );

        range.getFormat().getFont().setColor(C.navy);
    }

    const totalRow = CONFIG.people.length + 2;

    const totalRange = output.getRange(
        `L${totalRow}:S${totalRow}`
    );

    totalRange.getFormat().getFill().setColor(C.navy);
    totalRange.getFormat().getFont().setColor(C.white);
    totalRange.getFormat().getFont().setBold(true);

    output.getRange("U2:W2")
        .getFormat().getFill().setColor(C.student);

    output.getRange("U3:W3")
        .getFormat().getFill().setColor(C.normal);

    if (result.length > 0) {

        output.getRange(
            `E2:G${result.length + 1}`
        ).setNumberFormat("0.00");

        output.getRange(
            `H2:J${result.length + 1}`
        ).setNumberFormat('#,##0 "Ft"');
    }

    output.getRange(
        `N2:P${totalRow}`
    ).setNumberFormat("0.00");

    output.getRange(
        `Q2:S${totalRow}`
    ).setNumberFormat('#,##0 "Ft"');

    output.getRange("V2:W3")
        .setNumberFormat('#,##0 "Ft"');

    const widths: [string, number][] = [
        ["A:A", 100],
        ["B:B", 105],
        ["C:C", 105],
        ["D:D", 80],
        ["E:G", 95],
        ["H:J", 125],
        ["K:K", 20],
        ["L:L", 115],
        ["M:M", 85],
        ["N:P", 105],
        ["Q:S", 135],
        ["T:T", 20],
        ["U:U", 145],
        ["V:W", 110]
    ];

    for (const [range, width] of widths) {
        output.getRange(range).getFormat().setColumnWidth(width);
    }

    output.getRange("A1:J1").getFormat()
        .setHorizontalAlignment(
            ExcelScript.HorizontalAlignment.center
        );

    output.getRange("L1:S9").getFormat()
        .setHorizontalAlignment(
            ExcelScript.HorizontalAlignment.center
        );

    output.getRange("A1:J1").getFormat()
        .setVerticalAlignment(
            ExcelScript.VerticalAlignment.center
        );

    output.getRange("L1:S9").getFormat()
        .setVerticalAlignment(
            ExcelScript.VerticalAlignment.center
        );

    output.getFreezePanes().freezeRows(1);

    output.activate();
}
