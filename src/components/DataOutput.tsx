import { Button } from "@/components/ui/button";
import { Copy, Download, Eye } from "lucide-react";
import { toast } from "sonner";

interface DataOutputProps {
  value: string;
  format: string;
}

export const DataOutput = ({ value, format }: DataOutputProps) => {
  const copyToClipboard = async () => {
    if (!value) {
      toast.error("No data to copy");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const downloadFile = () => {
    if (!value) {
      toast.error("No data to download");
      return;
    }

    const getFileExtension = () => {
      switch (format) {
        case "json": return "json";
        case "xml": return "xml";
        case "yaml": return "yaml";
        case "csv": return "csv";
        default: return "txt";
      }
    };

    const getMimeType = () => {
      switch (format) {
        case "json": return "application/json";
        case "xml": return "application/xml";
        case "yaml": return "text/yaml";
        case "csv": return "text/csv";
        default: return "text/plain";
      }
    };

    const blob = new Blob([value], { type: getMimeType() });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-data.${getFileExtension()}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success("File downloaded!");
  };

  const formatCode = (code: string) => {
    if (!code) return "";
    
    try {
      // Basic formatting for JSON
      if (format === "json") {
        return JSON.stringify(JSON.parse(code), null, 2);
      }
      return code;
    } catch {
      return code;
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={copyToClipboard}
          disabled={!value}
          className="rounded-lg border-border/50 hover:bg-secondary/50 text-xs sm:text-sm h-8 sm:h-9"
        >
          <Copy className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Copy
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={downloadFile}
          disabled={!value}
          className="rounded-lg border-border/50 hover:bg-secondary/50 text-xs sm:text-sm h-8 sm:h-9"
        >
          <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Download
        </Button>
      </div>

      <div className="relative">
        <div className="code-display min-h-[180px] sm:min-h-[220px] lg:min-h-[280px] overflow-auto">
          {value ? (
            <pre className="whitespace-pre-wrap">
              <code className="text-xs sm:text-sm">{formatCode(value)}</code>
            </pre>
          ) : (
            <div className="flex items-center justify-center h-[180px] sm:h-[220px] lg:h-[280px] text-muted-foreground">
              <div className="text-center px-4">
                <Eye className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                <p className="text-sm sm:text-base lg:text-lg font-medium mb-1 sm:mb-2">Output will appear here</p>
                <p className="text-xs sm:text-sm">Convert your data to see the results</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {value && (
        <div className="text-xs sm:text-sm text-muted-foreground">
          {value.length} characters • {format.toUpperCase()} format
        </div>
      )}
    </div>
  );
};