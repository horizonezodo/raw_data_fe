export interface Area {
    id: number,
    areaCode: string;     
    areaName: string;       
    orgCode: string;        
    areaTypeCode: string;   
    wardCode: string;       
    areaType: string;       
    isRuralArea?: boolean;  
    description?: string;   
    filter?: string;        
    labels?: string[];
}

export interface AreaType {
    areaTypeCode: string;
    areaTypeName: string;
}

export interface WardDto {
    wardCode?: string;
    wardName?: string;
}