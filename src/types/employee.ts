export interface IEmployee {
    _id?: string
    name: string;
    position: string;
    phone: string;
    email: string;
    salary: number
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
