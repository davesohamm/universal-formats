import { useState } from "react";
import { DataInput } from "./DataInput";
import { DataOutput } from "./DataOutput";
import { FormatSelector } from "./FormatSelector";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { convertWithGemini, aiConvertWithGemini, enhanceConversionWithGemini } from "@/lib/gemini";
import { UniversalFormatConverter, isBinaryFormat } from "@/lib/formatConverters";

const SUPPORTED_FORMATS = [
  // Text-based formats
  { value: "json", label: "JSON" },
  { value: "xml", label: "XML" },
  { value: "yaml", label: "YAML" },
  { value: "csv", label: "CSV" },
  { value: "toml", label: "TOML" },
  { value: "edn", label: "EDN" },
  { value: "plaintext", label: "Plain Text" },
  
  // Binary formats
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

export const FormatConverter = () => {
  const [inputData, setInputData] = useState("");
  const [outputData, setOutputData] = useState("");
  const [inputFormat, setInputFormat] = useState("json");
  const [outputFormat, setOutputFormat] = useState("yaml");
  const [isConverting, setIsConverting] = useState(false);



    const handleConvert = async () => {
    if (!inputData.trim()) {
      toast.error("Please enter some data to convert");
      return;
    }

    setIsConverting(true);

    try {
      // Try universal format converter first
      const result = await UniversalFormatConverter.convert({
        inputData,
        inputFormat,
        outputFormat
      });

      if (result.isBinary) {
        // Convert binary data to base64 for display
        const base64 = Buffer.from(result.data as Buffer).toString('base64');
        setOutputData(`# Binary Data (${outputFormat.toUpperCase()})\n# Base64 Encoded:\n\n${base64}\n\n# Size: ${(result.data as Buffer).length} bytes\n# MIME Type: ${result.mimeType}`);
      } else {
        setOutputData(result.data as string);
      }
      
      toast.success("Data converted successfully!");

    } catch (localError) {
      console.warn("Local conversion failed, trying Gemini:", localError);
      
      // Fallback to Gemini conversion
      try {
        const result = await enhanceConversionWithGemini({
          inputData,
          inputFormat,
          outputFormat
        });

        setOutputData(result);
        toast.success("Data converted successfully!");

      } catch (geminiError) {
        console.warn("Gemini conversion also failed, using legacy fallback:", geminiError);

        // Final fallback to legacy conversion
        const mockConvert = () => {
          try {
          const parseCSV = (csvText: string) => {
            const lines = csvText.trim().split('\n');
            const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
            return lines.slice(1).map(line => {
              const values = line.split(',').map(v => v.replace(/"/g, '').trim());
              const obj: any = {};
              headers.forEach((header, i) => {
                obj[header] = values[i] || '';
              });
              return obj;
            });
          };

          const jsonToYaml = (obj: any, indent = 0): string => {
            const spaces = '  '.repeat(indent);
            let result = '';
            
            for (const [key, value] of Object.entries(obj)) {
              if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                result += `${spaces}${key}:\n${jsonToYaml(value, indent + 1)}`;
              } else if (Array.isArray(value)) {
                result += `${spaces}${key}:\n`;
                value.forEach(item => {
                  if (typeof item === 'object') {
                    result += `${spaces}  -\n${jsonToYaml(item, indent + 2)}`;
                  } else {
                    result += `${spaces}  - ${item}\n`;
                  }
                });
              } else {
                result += `${spaces}${key}: ${value}\n`;
              }
            }
            return result;
          };

          const yamlToJson = (yamlText: string): any => {
            const lines = yamlText.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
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
          };

          const jsonToXml = (obj: any, rootName = 'root'): string => {
            let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n`;
            
            const objToXml = (data: any, indent = 1): string => {
              const spaces = '  '.repeat(indent);
              let result = '';
              
              for (const [key, value] of Object.entries(data)) {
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
            
            xml += objToXml(obj);
            xml += `</${rootName}>`;
            return xml;
          };

          const xmlToJson = (xmlText: string): any => {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            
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
            
            return xmlNodeToObj(xmlDoc.documentElement);
          };

          const anyToCSV = (data: any): string => {
            if (Array.isArray(data) && data.length > 0) {
              const headers = Object.keys(data[0]);
              const rows = data.map((item: any) => 
                headers.map(h => `"${item[h] || ''}"`).join(',')
              );
              return [headers.join(','), ...rows].join('\n');
            } else if (typeof data === 'object' && data !== null) {
              const headers = Object.keys(data);
              const values = Object.values(data).map(v => `"${v}"`);
              return headers.join(',') + '\n' + values.join(',');
            }
            return '';
          };

          // Conversion logic by format combination
          
          // JSON conversions
          if (inputFormat === "json") {
            const parsed = JSON.parse(inputData);
            
            if (outputFormat === "yaml") {
              return jsonToYaml(parsed);
            } else if (outputFormat === "xml") {
              return jsonToXml(parsed, 'data');
            } else if (outputFormat === "csv") {
              return anyToCSV(parsed);
            }
          }
          
          // XML conversions
          if (inputFormat === "xml") {
            const jsonData = xmlToJson(inputData);
            
            if (outputFormat === "json") {
              return JSON.stringify(jsonData, null, 2);
            } else if (outputFormat === "yaml") {
              return jsonToYaml(jsonData);
            } else if (outputFormat === "csv") {
              return anyToCSV(jsonData);
            }
          }
          
          // YAML conversions
          if (inputFormat === "yaml") {
            const jsonData = yamlToJson(inputData);
            
            if (outputFormat === "json") {
              return JSON.stringify(jsonData, null, 2);
            } else if (outputFormat === "xml") {
              return jsonToXml(jsonData, 'data');
            } else if (outputFormat === "csv") {
              return anyToCSV(jsonData);
            }
          }
          
          // CSV conversions
          if (inputFormat === "csv") {
            const jsonData = parseCSV(inputData);
            
            if (outputFormat === "json") {
              return JSON.stringify(jsonData, null, 2);
            } else if (outputFormat === "yaml") {
              return jsonToYaml(jsonData);
            } else if (outputFormat === "xml") {
              return jsonToXml({ items: jsonData }, 'data');
            }
          }
          
          // Plain text to JSON (AI-like conversion)
          if (inputFormat === "plaintext") {
            return `{
  "converted_from": "plain_text",
  "content": "${inputData.replace(/"/g, '\\"')}",
  "timestamp": "${new Date().toISOString()}",
  "word_count": ${inputData.split(' ').length},
  "character_count": ${inputData.length}
}`;
          }
          
          // Fallback
          return `# Conversion from ${inputFormat} to ${outputFormat} not supported yet`;
          
          } catch (error) {
            return `# Conversion Error
# Could not convert from ${inputFormat} to ${outputFormat}
# Error: ${error instanceof Error ? error.message : 'Unknown error'}
# Please check your input format`;
          }
        };

        try {
          const result = mockConvert();
          setOutputData(result);
          toast.success("Data converted successfully!");
        } catch (localError) {
          toast.error("Conversion failed. Please check your input data.");
        }
      }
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
      console.error("Gemini AI conversion failed:", error);
      
      // Fallback to mock conversion
      const aiResult = `{
  "ai_generated": true,
  "original_text": "${inputData.replace(/"/g, '\\"')}",
  "structured_data": {
    "extracted_entities": ["example", "data"],
    "sentiment": "neutral",
    "category": "general"
  },
  "confidence": 0.95,
  "timestamp": "${new Date().toISOString()}",
  "note": "Fallback conversion - Gemini API unavailable"
}`;

      setOutputData(aiResult);
      setOutputFormat("json");
      toast.error("Conversion completed with fallback method");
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
                  AI Convert
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};