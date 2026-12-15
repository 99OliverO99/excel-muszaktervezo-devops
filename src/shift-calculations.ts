
export interface Shift {
    start: number;
    end: number;
}

export function clean(value: string): string {
    return String(value ?? "")
        .replace(/\u00A0/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function normalize(value: string): string {
    return clean(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export function parseShift(value: string): Shift | null {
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
}
