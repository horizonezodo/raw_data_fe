

export type OutputFormat = 'png' | 'jpeg' | 'bmp' | 'webp' | 'ico';
export type OutputType = 'base64' | 'blob';


export interface BasicEvent {
    clientX: number;
    clientY: number;
}


export interface CropperPosition {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}


export interface Dimensions {
    width: number;
    height: number;
}


export interface ExifTransform {
    rotate: number;
    flip: boolean;
}




export interface ImageCroppedEvent {
    base64?: string | null;
    blob?: Blob | null;
    objectUrl?: string | null;
    width: number;
    height: number;
    cropperPosition: CropperPosition;
    imagePosition: CropperPosition;
    offsetImagePosition?: CropperPosition;
}


export interface ImageTransform {
    scale?: number;
    rotate?: number;
    flipH?: boolean;
    flipV?: boolean;
    translateH?: number;
    translateV?: number;
    translateUnit?: '%' | 'px';
}


export interface LoadedImage {
    original: {
        objectUrl: string;
        image: HTMLImageElement;
        size: Dimensions;
    };
    transformed: {
        objectUrl: string;
        image: HTMLImageElement;
        size: Dimensions;
    };
    exifTransform: ExifTransform;
}



export type Position = 'left' | 'topleft' | 'top' | 'topright' | 'right' | 'bottomright' | 'bottom' | 'bottomleft' | 'center';

export interface MoveStart {
    active: boolean;
    type: MoveTypes | null;
    position: Position | null;
    transform?: ImageTransform;
    cropper: CropperPosition;
    clientX: number;
    clientY: number;
}

export enum MoveTypes {
    Drag = 'drag',
    Move = 'move',
    Resize = 'resize',
    Pinch = 'pinch'
}

export class CropperOptions {
    format: OutputFormat;
    output: OutputType;
    autoCrop: boolean;
    maintainAspectRatio: boolean;
    resetCropOnAspectRatioChange: boolean;
    aspectRatio: number;
    resizeToWidth: number;
    resizeToHeight: number;
    cropperMinWidth: number;
    cropperMinHeight: number;
    cropperMaxHeight: number;
    cropperMaxWidth: number;
    cropperStaticWidth: number;
    cropperStaticHeight: number;
    canvasRotation: number;
    roundCropper: boolean;
    onlyScaleDown: boolean;
    imageQuality: number;
    backgroundColor: string | null;
    containWithinAspectRatio: boolean;
    hideResizeSquares: boolean;
    alignImage: 'left' | 'center';
    cropperFrameAriaLabel: string | undefined;
    checkImageType: boolean;
}