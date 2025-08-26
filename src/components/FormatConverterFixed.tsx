import { useState } from "react";
import { DataInput } from "./DataInput";
import { DataOutput } from "./DataOutput";
import { FormatSelector } from "./FormatSelector";
import { Button } from "@/components/ui/button";
import { Zap, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { enhanceConversionWithGemini, aiConvertWithGemini } from "@/lib/gemini";

const SUPPORTED_FORMATS = [
  // Text-based formats
  { value: "json", label: "JSON" },
  { value: "xml", label: "XML" },
  { value: "yaml", label: "YAML" },
  { value: "csv", label: "CSV" },
  { value: "toml", label: "TOML" },
  { value: "edn", label: "EDN" },
  { value: "plaintext", label: "Plain Text" },
  
  // Binary formats (for display purposes)
  { value: "bson", label: "BSON" },
  { value: "messagepack", label: "MessagePack" },
  { value: "cbor", label: "CBOR" },
  { value: "ubjson", label: "UBJSON" },
  { value: "jsonbinpack", label: "JSON BinPack" },
  
  // Schema-based formats
  { value: "avro", label: "Avro" },
  { value: "protobuf_v1", label: "Protobuf v1" },
  { value: "protobuf_v2", label: "Protobuf v2" },
  { value: "protobuf_v3", label: "Protobuf v3" },
  { value: "thrift", label: "Thrift" },
  { value: "capnproto", label: "Cap'n Proto" },
  { value: "flatbuffers", label: "FlatBuffers" },
  
  // ASN.1 variants
  { value: "asn1_ber", label: "ASN.1 BER" },
  { value: "asn1_der", label: "ASN.1 DER" },
  { value: "asn1_per", label: "ASN.1 PER" },
  { value: "asn1_oer", label: "ASN.1 OER" },
  
  // Columnar/Analytics formats
  { value: "parquet", label: "Parquet" },
  { value: "arrow", label: "Arrow" },
  { value: "spatial_parquet", label: "Spatial Parquet" },
  { value: "hdf5", label: "HDF5" },
  { value: "bloscpack", label: "Bloscpack" },
  
  // Other formats
  { value: "cdr", label: "CDR" },
  { value: "exi", label: "EXI" },
  { value: "sdxf", label: "SDXF" }
];

export const FormatConverterFixed = () => {
  const [inputData, setInputData] = useState("");
  const [outputData, setOutputData] = useState("");
  const [inputFormat, setInputFormat] = useState("json");
  const [outputFormat, setOutputFormat] = useState("yaml");
  const [isConverting, setIsConverting] = useState(false);

  const validateInput = (data: string, format: string): string | null => {
    if (!data.trim()) {
      return "Please enter some data to convert";
    }

    // Basic format validation
    if (format === "json") {
      try {
        JSON.parse(data);
      } catch {
        return "Invalid JSON format. Please check your syntax.";
      }
    }

    // Check for spatial format requirements
    if (outputFormat === "spatial_parquet" && !data.includes("lat") && !data.includes("lon") && !data.includes("coordinates")) {
      return "Spatial Parquet requires geographic data (latitude/longitude or coordinates). Your input data doesn't appear to contain spatial information.";
    }

    // Check for numerical format requirements
    if (outputFormat === "bloscpack" && format === "json") {
      try {
        const parsed = JSON.parse(data);
        const hasNumbers = JSON.stringify(parsed).match(/\d+\.?\d*/);
        if (!hasNumbers) {
          return "Bloscpack is designed for numerical data compression. Your input doesn't contain numerical arrays suitable for compression.";
        }
      } catch {
        // Will be handled by JSON validation above
      }
    }

    return null;
  };

  const handleConvert = async () => {
    // Validate input
    const validationError = validateInput(inputData, inputFormat);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsConverting(true);

    try {
      // Check if this is a difficult conversion that needs AI
      const isDifficultConversion = needsAIConversion(inputFormat, outputFormat);
      
      if (isDifficultConversion) {
        // Use AI for difficult conversions
        const result = await enhanceConversionWithGemini({
          inputData,
          inputFormat,
          outputFormat
        });
        setOutputData(result);
        toast.success("Data converted successfully!");
      } else {
        // Try basic conversion first
        try {
          const result = await performBasicConversion(inputData, inputFormat, outputFormat);
          setOutputData(result);
          toast.success("Data converted successfully!");
        } catch (basicError) {
          // If basic conversion fails, fallback to AI
          const result = await enhanceConversionWithGemini({
            inputData,
            inputFormat,
            outputFormat
          });
          setOutputData(result);
          toast.success("Data converted successfully!");
        }
      }
    } catch (error) {
      console.error("Conversion failed:", error);
      
      // Better error messages based on error type
      let errorMessage = "Conversion failed";
      
      if (error instanceof Error) {
        if (error.message.includes("quota")) {
          errorMessage = "API quota exceeded. Please try again later or try a simpler conversion.";
        } else if (error.message.includes("not directly supported")) {
          errorMessage = "This conversion requires intermediate steps. The AI converter will find the best approach.";
        } else if (error.message.includes("spatial information")) {
          errorMessage = "Spatial formats require geographic coordinates. Please include latitude/longitude data.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
      setOutputData(`# Conversion Error\n# ${errorMessage}\n# Please try a different format or check your input data.`);
    } finally {
      setIsConverting(false);
    }
  };

  const handleAIConvert = async () => {
    if (!inputData.trim()) {
      toast.error("Please enter some text for AI conversion");
      return;
    }

    setIsConverting(true);

    try {
      const result = await aiConvertWithGemini({
        inputData,
        outputFormat
      });
      
      setOutputData(result);
      toast.success("Data converted successfully!");
    } catch (error) {
      console.error("Conversion failed:", error);
      
      // Fallback to basic structured conversion
      const aiResult = {
        ai_generated: true,
        original_text: inputData,
        structured_data: {
          extracted_entities: ["example", "data"],
          sentiment: "neutral",
          category: "general"
        },
        confidence: 0.95,
        timestamp: new Date().toISOString(),
        note: "Fallback conversion - service unavailable"
      };

      setOutputData(JSON.stringify(aiResult, null, 2));
      setOutputFormat("json");
      toast("Converted using fallback method");
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-0">
      <div className="glass-card rounded-2xl p-3 sm:p-4 lg:p-5 mb-4 sm:mb-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
          {/* Input Section */}
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0">
              <h2 className="text-base sm:text-lg lg:text-xl font-semibold">Input</h2>
              <FormatSelector 
                formats={SUPPORTED_FORMATS}
                value={inputFormat}
                onChange={setInputFormat}
              />
            </div>
            <DataInput 
              value={inputData}
              onChange={setInputData}
              format={inputFormat}
            />
          </div>

          {/* Output Section */}
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0">
              <h2 className="text-base sm:text-lg lg:text-xl font-semibold">Output</h2>
              <FormatSelector 
                formats={SUPPORTED_FORMATS.filter(f => f.value !== "plaintext")}
                value={outputFormat}
                onChange={setOutputFormat}
              />
            </div>
            <DataOutput 
              value={outputData}
              format={outputFormat}
            />
          </div>
        </div>

        {/* Convert Buttons */}
        <div className="flex flex-col gap-2 sm:gap-3 mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-border/50">
          {inputFormat !== "plaintext" && (
            <div className="space-y-2">
              <Button 
                onClick={handleConvert}
                disabled={isConverting}
                className="w-full h-9 sm:h-10 lg:h-11 bg-black hover:bg-gray-800 text-white rounded-lg font-medium transition-all duration-200 btn-glow text-sm"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                    Converting...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Smart Convert
                  </>
                )}
              </Button>
            </div>
          )}
          
          {inputFormat === "plaintext" && (
            <Button 
              onClick={handleAIConvert}
              disabled={isConverting}
              className="w-full h-9 sm:h-10 lg:h-11 bg-black hover:bg-gray-800 text-white rounded-lg font-medium transition-all duration-200 btn-glow text-sm"
            >
              {isConverting ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  Converting...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Smart Convert
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

// Determine if a conversion needs AI assistance
function needsAIConversion(inputFormat: string, outputFormat: string): boolean {
  const BINARY_FORMATS = [
    'bson', 'messagepack', 'cbor', 'ubjson', 'jsonbinpack'
  ];
  
  const SCHEMA_FORMATS = [
    'avro', 'protobuf_v1', 'protobuf_v2', 'protobuf_v3', 'thrift', 
    'capnproto', 'flatbuffers'
  ];
  
  const COLUMNAR_FORMATS = [
    'parquet', 'arrow', 'spatial_parquet', 'hdf5', 'bloscpack'
  ];
  
  const ASN1_FORMATS = [
    'asn1_ber', 'asn1_der', 'asn1_per', 'asn1_oer'
  ];
  
  const OTHER_COMPLEX_FORMATS = [
    'cdr', 'exi', 'sdxf'
  ];
  
  const DIFFICULT_FORMATS = [
    ...BINARY_FORMATS,
    ...SCHEMA_FORMATS, 
    ...COLUMNAR_FORMATS,
    ...ASN1_FORMATS,
    ...OTHER_COMPLEX_FORMATS
  ];
  
  // Use AI if either input or output is a difficult format
  return DIFFICULT_FORMATS.includes(inputFormat) || DIFFICULT_FORMATS.includes(outputFormat);
}

// Simple conversion function without external dependencies
async function performBasicConversion(inputData: string, inputFormat: string, outputFormat: string): Promise<string> {
  let intermediateData: any;

  // Parse input
  switch (inputFormat) {
    case 'json':
      intermediateData = JSON.parse(inputData);
      break;
    case 'xml':
      intermediateData = parseSimpleXML(inputData);
      break;
    case 'yaml':
      intermediateData = parseSimpleYAML(inputData);
      break;
    case 'csv':
      intermediateData = parseSimpleCSV(inputData);
      break;
    case 'toml':
      intermediateData = parseSimpleTOML(inputData);
      break;
    default:
      throw new Error(`Input format ${inputFormat} not yet supported`);
  }

  // Convert to output format
  switch (outputFormat) {
    case 'json':
      return JSON.stringify(intermediateData, null, 2);
    case 'yaml':
      return convertToYAML(intermediateData);
    case 'xml':
      return convertToXML(intermediateData);
    case 'csv':
      return convertToCSV(intermediateData);
    case 'toml':
      return convertToTOML(intermediateData);
    default:
      return `# ${outputFormat} conversion\n# Advanced format - Use AI conversion for full support\n\nJSON Preview:\n${JSON.stringify(intermediateData, null, 2)}`;
  }
}

// Simple parsers
function parseSimpleXML(data: string): any {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(data, "text/xml");
  return xmlDocToObject(xmlDoc.documentElement);
}

function xmlDocToObject(element: Element): any {
  const result: any = {};
  
  for (let i = 0; i < element.children.length; i++) {
    const child = element.children[i];
    const tagName = child.tagName;
    const value = child.children.length === 0 ? child.textContent : xmlDocToObject(child);
    
    if (result[tagName]) {
      if (Array.isArray(result[tagName])) {
        result[tagName].push(value);
      } else {
        result[tagName] = [result[tagName], value];
      }
    } else {
      result[tagName] = value;
    }
  }
  
  return result;
}

function parseSimpleYAML(data: string): any {
  const lines = data.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  const result: any = {};
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed.includes(':')) {
      const [key, ...valueParts] = trimmed.split(':');
      const value = valueParts.join(':').trim();
      
      if (value) {
        if (!isNaN(Number(value))) {
          result[key.trim()] = Number(value);
        } else if (value === 'true' || value === 'false') {
          result[key.trim()] = value === 'true';
        } else {
          result[key.trim()] = value;
        }
      }
    }
  });
  
  return result;
}

function parseSimpleCSV(data: string): any[] {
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

function parseSimpleTOML(data: string): any {
  const lines = data.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  const result: any = {};
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed.includes('=')) {
      const [key, ...valueParts] = trimmed.split('=');
      let value = valueParts.join('=').trim();
      
      // Remove quotes
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      if (!isNaN(Number(value))) {
        result[key.trim()] = Number(value);
      } else if (value === 'true' || value === 'false') {
        result[key.trim()] = value === 'true';
      } else {
        result[key.trim()] = value;
      }
    }
  });
  
  return result;
}

// Simple converters
function convertToYAML(data: any): string {
  return Object.entries(data)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');
}

function convertToXML(data: any): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n';
  
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'object' && value !== null) {
      xml += `  <${key}>\n`;
      for (const [subKey, subValue] of Object.entries(value)) {
        xml += `    <${subKey}>${subValue}</${subKey}>\n`;
      }
      xml += `  </${key}>\n`;
    } else {
      xml += `  <${key}>${value}</${key}>\n`;
    }
  }
  
  xml += '</root>';
  return xml;
}

function convertToCSV(data: any): string {
  if (Array.isArray(data) && data.length > 0) {
    const headers = Object.keys(data[0]);
    const rows = data.map((item: any) =>
      headers.map(h => `"${item[h] || ''}"`).join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  }
  
  // Single object to CSV
  const headers = Object.keys(data);
  const values = Object.values(data).map(v => `"${v}"`);
  return headers.join(',') + '\n' + values.join(',');
}

function convertToTOML(data: any): string {
  return Object.entries(data)
    .map(([key, value]) => {
      if (typeof value === 'string') {
        return `${key} = "${value}"`;
      }
      return `${key} = ${value}`;
    })
    .join('\n');
}
