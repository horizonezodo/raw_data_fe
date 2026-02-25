export interface Common {
    commonCode: string;
    commonName: string;
    parentCode: string;
    children?: Common[];
}