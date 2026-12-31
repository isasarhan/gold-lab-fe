export interface IEmployee {
    _id?: string
    name: string;
    position: string;
    phone?: string | null;
    email?: string | null;
    salary: number
    /** Codes of the factory sections this person works in. */
    sections?: string[];
    /** False: no longer gets factory gold. Missing on older records, which count as active. */
    active?: boolean;
}

export interface IAttendence {
    employee: IEmployee;
    arrival: Date;
    departure: Date
}

/** One day in the attendance chart; the times are hours, e.g. 8.5 is 8:30. */
export interface IAttendancePoint {
    date: string
    arrival: number
    departure: number
}
