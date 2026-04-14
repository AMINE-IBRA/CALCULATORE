/**
 * CalcPro — Unit Converter Engine
 */

const converterData = {
    length: {
        units: {
            km: { name: 'Kilometer', factor: 1000 },
            m: { name: 'Meter', factor: 1 },
            cm: { name: 'Centimeter', factor: 0.01 },
            mm: { name: 'Millimeter', factor: 0.001 },
            mi: { name: 'Mile', factor: 1609.34 },
            yd: { name: 'Yard', factor: 0.9144 },
            ft: { name: 'Foot', factor: 0.3048 },
            in: { name: 'Inch', factor: 0.0254 }
        },
        formula: (v, f, t) => `1 ${f} = ${((converterData.length.units[f].factor / converterData.length.units[t].factor)).toFixed(4)} ${t}`
    },
    weight: {
        units: {
            t: { name: 'Tonne', factor: 1000000 },
            kg: { name: 'Kilogram', factor: 1000 },
            g: { name: 'Gram', factor: 1 },
            mg: { name: 'Milligram', factor: 0.001 },
            lb: { name: 'Pound', factor: 453.592 },
            oz: { name: 'Ounce', factor: 28.3495 }
        },
        formula: (v, f, t) => `1 ${f} = ${((converterData.weight.units[f].factor / converterData.weight.units[t].factor)).toFixed(4)} ${t}`
    },
    temperature: {
        units: {
            c: { name: 'Celsius' },
            f: { name: 'Fahrenheit' },
            k: { name: 'Kelvin' }
        },
        convert: (val, from, to) => {
            let celsius;
            if (from === 'c') celsius = val;
            else if (from === 'f') celsius = (val - 32) * 5 / 9;
            else if (from === 'k') celsius = val - 273.15;

            if (to === 'c') return celsius;
            if (to === 'f') return (celsius * 9 / 5) + 32;
            if (to === 'k') return celsius + 273.15;
        },
        formula: (v, f, t) => {
            if (f === t) return `1 ${f.toUpperCase()} = 1 ${t.toUpperCase()}`;
            if (f === 'c' && t === 'f') return `(°C × 9/5) + 32 = °F`;
            if (f === 'f' && t === 'c') return `(°F − 32) × 5/9 = °C`;
            return '';
        }
    },
    speed: {
        units: {
            mps: { name: 'Meters/sec', factor: 1 },
            kph: { name: 'Km/hour', factor: 1 / 3.6 },
            mph: { name: 'Miles/hour', factor: 0.44704 },
            knot: { name: 'Knot', factor: 0.514444 }
        },
        formula: (v, f, t) => `1 ${f} = ${((converterData.speed.units[f].factor / converterData.speed.units[t].factor)).toFixed(4)} ${t}`
    },
    data: {
        units: {
            b: { name: 'Byte', factor: 1 },
            kb: { name: 'Kilobyte', factor: 1024 },
            mb: { name: 'Megabyte', factor: 1024**2 },
            gb: { name: 'Gigabyte', factor: 1024**3 },
            tb: { name: 'Terabyte', factor: 1024**4 }
        },
        formula: (v, f, t) => `1 ${f.toUpperCase()} = ${(converterData.data.units[f].factor / converterData.data.units[t].factor)} ${t.toUpperCase()}`
    }
};

class UnitConverter {
    constructor() {
        this.category = 'length';
    }

    setCategory(cat) {
        this.category = cat;
    }

    getUnits() {
        return converterData[this.category].units;
    }

    convert(value, from, to) {
        const cat = converterData[this.category];
        if (cat.convert) {
            return cat.convert(parseFloat(value), from, to);
        } else {
            const fromFactor = cat.units[from].factor;
            const toFactor = cat.units[to].factor;
            return (value * fromFactor) / toFactor;
        }
    }

    getFormula(value, from, to) {
        return converterData[this.category].formula(value, from, to);
    }
}
