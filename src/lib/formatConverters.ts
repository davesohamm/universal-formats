// Simple Format Converter Library
// Supports basic text formats and provides framework for binary formats

// Type definitions
export interface ConversionOptions {
  inputData: string | Buffer;
  inputFormat: string;
  outputFormat: string;
  schema?: string;
  options?: any;
}

export interface ConversionResult {
  data: string | Buffer;
  mimeType: string;
  fileExtension: string;
  isBinary: boolean;
}

// Binary format detection
const BINARY_FORMATS = [
  'bson', 'messagepack', 'cbor', 'ubjson', 'jsonbinpack',
  'avro', 'protobuf_v1', 'protobuf_v2', 'protobuf_v3', 'thrift',
  'parquet', 'arrow', 'capnproto', 'flatbuffers', 'hdf5', 'bloscpack',
  'asn1_ber', 'asn1_der', 'asn1_per', 'asn1_oer', 'cdr', 'exi'
];

export const isBinaryFormat = (format: string): boolean => BINARY_FORMATS.includes(format);

// Text-based converters
export class TextFormatConverter {
  static parseJSON(data: string): any {
    try {
      return JSON.parse(data);
    } catch (error) {
      throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static parseXML(data: string): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        // Simple XML parsing fallback
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data, "text/xml");
        
        const xmlNodeToObj = (node: Element): any => {
          const obj: any = {};
          
          // Handle attributes
          for (let i = 0; i < node.attributes.length; i++) {
            const attr = node.attributes[i];
            obj[`@${attr.name}`] = attr.value;
          }
          
          // Handle child elements
          if (node.children.length === 0) {
            return node.textContent?.trim() || "";
          }
          
          for (let i = 0; i < node.children.length; i++) {
            const child = node.children[i];
            const childName = child.tagName;
            const childValue = xmlNodeToObj(child);
            
            if (obj[childName]) {
              if (Array.isArray(obj[childName])) {
                obj[childName].push(childValue);
              } else {
                obj[childName] = [obj[childName], childValue];
              }
            } else {
              obj[childName] = childValue;
            }
          }
          
          return obj;
        };
        
        resolve(xmlNodeToObj(xmlDoc.documentElement));
      } catch (error) {
        reject(new Error(`Invalid XML: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    });
  }

  static parseYAML(data: string): any {
    try {
      // Simple YAML parser for basic cases
      const lines = data.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
      const result: any = {};
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.includes(':')) {
          const colonIndex = trimmed.indexOf(':');
          const key = trimmed.substring(0, colonIndex).trim();
          const value = trimmed.substring(colonIndex + 1).trim();
          
          if (value === '') return;
          
          // Handle numbers
          if (!isNaN(Number(value))) {
            result[key] = Number(value);
          } else if (value === 'true' || value === 'false') {
            result[key] = value === 'true';
          } else {
            result[key] = value;
          }
        }
      });
      
      return result;
    } catch (error) {
      throw new Error(`Invalid YAML: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static parseCSV(data: string): any[] {
    const lines = data.trim().split('\n');
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.replace(/"/g, '').trim());
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header] = values[i] || '';
      });
      return obj;
    });
  }

  static parseTOML(data: string): any {
    try {
      // Simple TOML parser for basic cases
      const lines = data.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
      const result: any = {};
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.includes('=')) {
          const equalIndex = trimmed.indexOf('=');
          const key = trimmed.substring(0, equalIndex).trim();
          let value = trimmed.substring(equalIndex + 1).trim();
          
          // Remove quotes
          if ((value.startsWith('"') && value.endsWith('"')) || 
              (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
          }
          
          // Handle numbers and booleans
          if (!isNaN(Number(value))) {
            result[key] = Number(value);
          } else if (value === 'true' || value === 'false') {
            result[key] = value === 'true';
          } else {
            result[key] = value;
          }
        }
      });
      
      return result;
    } catch (error) {
      throw new Error(`Invalid TOML: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static parseEDN(data: string): any {
    // Simplified EDN parser (for basic cases)
    try {
      // Convert EDN-like syntax to JSON-compatible format
      let jsonStr = data
        .replace(/\:([a-zA-Z_][a-zA-Z0-9_-]*)/g, '"$1"')  // Convert keywords to strings
        .replace(/\#\{([^}]*)\}/g, '[$1]')  // Convert sets to arrays
        .replace(/\^[^\s]+\s+/g, '');  // Remove metadata
      
      return JSON.parse(jsonStr);
    } catch (error) {
      throw new Error(`Invalid EDN: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Output formatters
  static toJSON(data: any, pretty: boolean = true): string {
    return JSON.stringify(data, null, pretty ? 2 : 0);
  }

  static toXML(data: any, rootName: string = 'root'): string {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n`;
    
    const objToXml = (obj: any, indent = 1): string => {
      const spaces = '  '.repeat(indent);
      let result = '';
      
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          result += `${spaces}<${key}>\n${objToXml(value, indent + 1)}${spaces}</${key}>\n`;
        } else if (Array.isArray(value)) {
          value.forEach(item => {
            if (typeof item === 'object') {
              result += `${spaces}<${key}>\n${objToXml(item, indent + 1)}${spaces}</${key}>\n`;
            } else {
              result += `${spaces}<${key}>${item}</${key}>\n`;
            }
          });
        } else {
          result += `${spaces}<${key}>${value}</${key}>\n`;
        }
      }
      
      return result;
    };
    
    xml += objToXml(data);
    xml += `</${rootName}>`;
    return xml;
  }

  static toYAML(data: any): string {
    const convertValue = (val: any, indent = 0): string => {
      const spaces = '  '.repeat(indent);
      
      if (val === null) return 'null';
      if (typeof val === 'boolean' || typeof val === 'number') return val.toString();
      if (typeof val === 'string') return val;
      if (Array.isArray(val)) {
        return val.map(item => `\n${spaces}- ${convertValue(item, indent + 1)}`).join('');
      }
      if (typeof val === 'object') {
        return Object.entries(val)
          .map(([k, v]) => `\n${spaces}${k}: ${convertValue(v, indent + 1)}`)
          .join('');
      }
      return String(val);
    };
    
    return convertValue(data).trim();
  }

  static toCSV(data: any): string {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('CSV output requires an array of objects');
    }
    
    const headers = Object.keys(data[0]);
    const rows = data.map((item: any) =>
      headers.map(h => `"${String(item[h] || '')}"`).join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  }

  static toTOML(data: any): string {
    const convertValue = (val: any): string => {
      if (typeof val === 'string') return `"${val}"`;
      if (typeof val === 'boolean' || typeof val === 'number') return val.toString();
      return `"${String(val)}"`;
    };
    
    return Object.entries(data)
      .map(([key, value]) => `${key} = ${convertValue(value)}`)
      .join('\n');
  }

  static toEDN(data: any): string {
    // Convert to EDN format (simplified)
    const convertValue = (val: any): string => {
      if (val === null) return 'nil';
      if (typeof val === 'boolean') return val.toString();
      if (typeof val === 'number') return val.toString();
      if (typeof val === 'string') return `"${val}"`;
      if (Array.isArray(val)) return `[${val.map(convertValue).join(' ')}]`;
      if (typeof val === 'object') {
        const pairs = Object.entries(val).map(([k, v]) => `:${k} ${convertValue(v)}`);
        return `{${pairs.join(' ')}}`;
      }
      return String(val);
    };
    return convertValue(data);
  }
}

// Main converter class
export class UniversalFormatConverter {
  static async convert(options: ConversionOptions): Promise<ConversionResult> {
    const { inputData, inputFormat, outputFormat } = options;
    
    try {
      // First, parse the input data to intermediate format
      let intermediateData: any;
      
      // Parse input
      if (typeof inputData === 'string') {
        switch (inputFormat) {
          case 'json':
            intermediateData = TextFormatConverter.parseJSON(inputData);
            break;
          case 'xml':
            intermediateData = await TextFormatConverter.parseXML(inputData);
            break;
          case 'yaml':
            intermediateData = TextFormatConverter.parseYAML(inputData);
            break;
          case 'csv':
            intermediateData = TextFormatConverter.parseCSV(inputData);
            break;
          case 'toml':
            intermediateData = TextFormatConverter.parseTOML(inputData);
            break;
          case 'edn':
            intermediateData = TextFormatConverter.parseEDN(inputData);
            break;
          case 'plaintext':
            intermediateData = { text: inputData, timestamp: new Date().toISOString() };
            break;
          default:
            throw new Error(`Unsupported input format: ${inputFormat}`);
        }
      } else {
        throw new Error(`Binary input parsing not yet implemented for: ${inputFormat}`);
      }

      // Convert to output format
      let result: string | Buffer;
      let mimeType: string;
      let fileExtension: string;
      let isBinary: boolean;

      switch (outputFormat) {
        case 'json':
          result = TextFormatConverter.toJSON(intermediateData);
          mimeType = 'application/json';
          fileExtension = 'json';
          isBinary = false;
          break;
        
        case 'xml':
          result = TextFormatConverter.toXML(intermediateData);
          mimeType = 'application/xml';
          fileExtension = 'xml';
          isBinary = false;
          break;
        
        case 'yaml':
          result = TextFormatConverter.toYAML(intermediateData);
          mimeType = 'text/yaml';
          fileExtension = 'yaml';
          isBinary = false;
          break;
        
        case 'csv':
          result = TextFormatConverter.toCSV(intermediateData);
          mimeType = 'text/csv';
          fileExtension = 'csv';
          isBinary = false;
          break;
        
        case 'toml':
          result = TextFormatConverter.toTOML(intermediateData);
          mimeType = 'text/toml';
          fileExtension = 'toml';
          isBinary = false;
          break;
        
        case 'edn':
          result = TextFormatConverter.toEDN(intermediateData);
          mimeType = 'application/edn';
          fileExtension = 'edn';
          isBinary = false;
          break;

        // Binary and complex formats (require AI assistance)
        case 'bson':
        case 'messagepack':
        case 'cbor':
        case 'ubjson':
        case 'avro':
        case 'protobuf_v1':
        case 'protobuf_v2':
        case 'protobuf_v3':
        case 'thrift':
        case 'parquet':
        case 'arrow':
        case 'capnproto':
        case 'flatbuffers':
        case 'hdf5':
        case 'bloscpack':
        case 'asn1_ber':
        case 'asn1_der':
        case 'asn1_per':
        case 'asn1_oer':
        case 'cdr':
        case 'exi':
        case 'sdxf':
        case 'spatial_parquet':
        case 'jsonbinpack':
          throw new Error(`${outputFormat} conversion requires AI assistance for advanced encoding.`);

        default:
          throw new Error(`Unsupported output format: ${outputFormat}`);
      }

      return {
        data: result,
        mimeType,
        fileExtension,
        isBinary
      };

    } catch (error) {
      throw new Error(`Conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static getFormatInfo(format: string) {
    const formatMap: Record<string, any> = {
      // Text formats
      json: { type: 'text', description: 'JavaScript Object Notation', needsAI: false },
      xml: { type: 'text', description: 'eXtensible Markup Language', needsAI: false },
      yaml: { type: 'text', description: 'YAML Ain\'t Markup Language', needsAI: false },
      csv: { type: 'text', description: 'Comma-Separated Values', needsAI: false },
      toml: { type: 'text', description: 'Tom\'s Obvious, Minimal Language', needsAI: false },
      edn: { type: 'text', description: 'Extensible Data Notation', needsAI: false },
      plaintext: { type: 'text', description: 'Plain text for intelligent structuring', needsAI: true },
      
      // Binary formats
      bson: { type: 'binary', description: 'Binary JSON format', needsAI: true },
      messagepack: { type: 'binary', description: 'MessagePack binary serialization', needsAI: true },
      cbor: { type: 'binary', description: 'Concise Binary Object Representation', needsAI: true },
      ubjson: { type: 'binary', description: 'Universal Binary JSON', needsAI: true },
      jsonbinpack: { type: 'binary', description: 'JSON BinPack compression', needsAI: true },
      
      // Schema-based formats
      avro: { type: 'schema', description: 'Apache Avro data serialization', needsAI: true },
      protobuf_v1: { type: 'schema', description: 'Protocol Buffers v1', needsAI: true },
      protobuf_v2: { type: 'schema', description: 'Protocol Buffers v2', needsAI: true },
      protobuf_v3: { type: 'schema', description: 'Protocol Buffers v3', needsAI: true },
      thrift: { type: 'schema', description: 'Apache Thrift framework', needsAI: true },
      capnproto: { type: 'schema', description: 'Cap\'n Proto serialization', needsAI: true },
      flatbuffers: { type: 'schema', description: 'FlatBuffers serialization', needsAI: true },
      
      // Columnar formats
      parquet: { type: 'columnar', description: 'Apache Parquet columnar storage', needsAI: true },
      arrow: { type: 'columnar', description: 'Apache Arrow columnar format', needsAI: true },
      spatial_parquet: { type: 'columnar', description: 'Spatial Parquet with geographic data', needsAI: true },
      hdf5: { type: 'columnar', description: 'HDF5 scientific data format', needsAI: true },
      bloscpack: { type: 'columnar', description: 'Bloscpack compressed storage', needsAI: true },
      
      // ASN.1 formats
      asn1_ber: { type: 'asn1', description: 'ASN.1 Basic Encoding Rules', needsAI: true },
      asn1_der: { type: 'asn1', description: 'ASN.1 Distinguished Encoding Rules', needsAI: true },
      asn1_per: { type: 'asn1', description: 'ASN.1 Packed Encoding Rules', needsAI: true },
      asn1_oer: { type: 'asn1', description: 'ASN.1 Octet Encoding Rules', needsAI: true },
      
      // Other specialized formats
      cdr: { type: 'specialized', description: 'Common Data Representation', needsAI: true },
      exi: { type: 'specialized', description: 'Efficient XML Interchange', needsAI: true },
      sdxf: { type: 'specialized', description: 'Structured Data Exchange Format', needsAI: true },
    };
    
    return formatMap[format] || { type: 'unknown', description: 'Unknown format', needsAI: true };
  }
}