import { useState } from "react";
import { Button } from "@/components/ui/button";

const BASIC_FORMATS = [
  { value: "json", label: "JSON" },
  { value: "xml", label: "XML" },
  { value: "yaml", label: "YAML" },
  { value: "csv", label: "CSV" },
];

export const FormatConverterSimple = () => {
  const [inputData, setInputData] = useState("");
  const [outputData, setOutputData] = useState("");
  const [inputFormat, setInputFormat] = useState("json");
  const [outputFormat, setOutputFormat] = useState("yaml");

  const handleConvert = () => {
    try {
      if (!inputData.trim()) {
        setOutputData("# Error: Please enter some data to convert");
        return;
      }

      // Simple JSON to YAML conversion
      if (inputFormat === "json" && outputFormat === "yaml") {
        const parsed = JSON.parse(inputData);
        const yaml = Object.entries(parsed)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n');
        setOutputData(yaml);
      } else {
        setOutputData(`# Converting from ${inputFormat} to ${outputFormat}\n# Feature coming soon!`);
      }
    } catch (error) {
      setOutputData(`# Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="glass-card rounded-2xl p-6 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Input</h2>
              <select 
                value={inputFormat} 
                onChange={(e) => setInputFormat(e.target.value)}
                className="px-3 py-1 border rounded"
              >
                {BASIC_FORMATS.map(format => (
                  <option key={format.value} value={format.value}>
                    {format.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              placeholder='{"name": "John", "age": 30}'
              className="w-full h-64 p-3 border rounded-lg font-mono text-sm"
            />
          </div>

          {/* Output Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Output</h2>
              <select 
                value={outputFormat} 
                onChange={(e) => setOutputFormat(e.target.value)}
                className="px-3 py-1 border rounded"
              >
                {BASIC_FORMATS.map(format => (
                  <option key={format.value} value={format.value}>
                    {format.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={outputData}
              readOnly
              placeholder="Converted data will appear here..."
              className="w-full h-64 p-3 border rounded-lg font-mono text-sm bg-muted/50"
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t">
          <Button 
            onClick={handleConvert}
            className="w-full bg-black hover:bg-gray-800 text-white"
          >
            Convert
          </Button>
        </div>
      </div>
    </div>
  );
};
