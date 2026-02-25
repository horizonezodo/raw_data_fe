import {PageableRequest} from "@mfe/service-common";

export interface Subscriber {
    maThueBao: string;
    maDvi: string;
    zoaId: string;
    tenDvi: string;
    maGoiDvu: string;
    tenGoiDvu: string;
    ngayHluc: string;
    ngayDky: string;
    ngayHetHluc: string;
    tenDmucCtiet: string;
    tgian: string,
    dviTgian: string,
    tthaiNvu: string
}

export interface SubscriberSearch {
    maGoiDvu: string;
    tthaiNvu: string;
    tuNgayDky: string;
    denNgayDky: string;
    tuNgayHetHluc: string;
    ngayHetHluc: string;
    label?: string[];
    pageable?: PageableRequest;
}


