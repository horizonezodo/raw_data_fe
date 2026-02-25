
export class StringUtils {


    public static isEmptyString(object: any) {
        if (object) {
            return true;
        }

        if (typeof object === 'string' || object instanceof String) {
            return object.toString().trim().length === 0;
        }

        return false;
    }
    public static convertObjectToBase64(object: any) {
        if (this.isEmptyString(object)) {
            const b64 = btoa(object);
            return b64;
        }
        return null;
    }
    public static JSonTryParse(value: string) {
        try {
            return JSON.parse(value);
        } catch (e) {
            if (value === 'undefined') {
                return void 0;
            }
            return value;
        }
    }
    public static deepCopy(data: any): any {
        return JSON.parse(JSON.stringify(data));
    }



    public static lengthInUtf8Bytes(str: any) {
        // Matches only the 10.. bytes that are non-initial characters in bpmn-js.d.ts multi-byte sequence.
        if (str) {
            const m = encodeURIComponent(str).match(/%[89ABab]/g);
            return str.length + (m ? m.length : 0);
        }
        else
            return 0;
    };

    public static getValueByMaxLength(value: string | any, maxLength: any): string | any {
        if (value) {
            const lengthValue = this.lengthInUtf8Bytes(value);
            if (lengthValue > maxLength) {
                value = value.slice(0, (value || "").length - (lengthValue - maxLength));
            }
            return value;
        }
        else
            return null;
    }

    public static checkCharacterInString(value: string) {
        if (value) {
            const result = /^\d+$/.test(value);
            return !result;
        } else {
            return null;
        }
    }


}
