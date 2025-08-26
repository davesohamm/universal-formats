import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UniversalFormatConverter } from "@/lib/formatConverters";

interface Format {
  value: string;
  label: string;
}

interface FormatSelectorProps {
  formats: Format[];
  value: string;
  onChange: (value: string) => void;
}

export const FormatSelector = ({ formats, value, onChange }: FormatSelectorProps) => {
  const selectedFormat = formats.find(f => f.value === value);
  const info = UniversalFormatConverter.getFormatInfo(value);
  
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[200px] sm:w-[220px] lg:w-[240px] rounded-xl border-2 border-border/20 bg-gradient-to-r from-background to-background/50 backdrop-blur-sm hover:border-border/40 transition-all duration-200 shadow-sm">
        <div className="flex items-center gap-3 py-1">
          <div className={`w-3 h-3 rounded-full ${getTypeColor(info.type)}`}></div>
          <div className="flex flex-col items-start flex-1">
            <span className="font-medium text-sm">{selectedFormat?.label}</span>
            <span className="text-xs text-muted-foreground capitalize">{info.type}</span>
          </div>
        </div>
      </SelectTrigger>
      <SelectContent className="rounded-xl border-border/30 bg-popover/95 backdrop-blur-xl max-h-[400px] overflow-y-auto w-[280px] shadow-xl">
        <div className="p-2">
          <div className="text-xs font-medium text-muted-foreground mb-3 px-2">Select Format</div>
          {formats.map((format) => {
            const formatInfo = UniversalFormatConverter.getFormatInfo(format.value);
            return (
              <SelectItem 
                key={format.value} 
                value={format.value}
                className="rounded-lg hover:bg-accent/70 py-3 px-3 cursor-pointer transition-colors duration-150 my-1"
              >
                <div className="flex items-center gap-3 w-full">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${getTypeColor(formatInfo.type)}`}></div>
                  <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 w-full">
                      <span className="font-medium text-sm truncate">{format.label}</span>
                      <div className="flex gap-1">
                        {formatInfo.type === 'binary' && (
                          <span className="text-xs bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-md font-medium">
                            Binary
                          </span>
                        )}
                        {formatInfo.type === 'schema' && (
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md font-medium">
                            Schema
                          </span>
                        )}
                        {formatInfo.type === 'columnar' && (
                          <span className="text-xs bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-md font-medium">
                            Columnar
                          </span>
                        )}
                        {formatInfo.type === 'asn1' && (
                          <span className="text-xs bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded-md font-medium">
                            ASN.1
                          </span>
                        )}
                        {formatInfo.type === 'specialized' && (
                          <span className="text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md font-medium">
                            Special
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground leading-tight">{formatInfo.description}</span>
                  </div>
                </div>
              </SelectItem>
            );
          })}
        </div>
      </SelectContent>
    </Select>
  );
};

// Helper function to get color based on format type
function getTypeColor(type: string): string {
  switch (type) {
    case 'text':
      return 'bg-gradient-to-r from-gray-400 to-gray-500';
    case 'binary':
      return 'bg-gradient-to-r from-orange-400 to-orange-500';
    case 'schema':
      return 'bg-gradient-to-r from-blue-400 to-blue-500';
    case 'columnar':
      return 'bg-gradient-to-r from-green-400 to-green-500';
    case 'asn1':
      return 'bg-gradient-to-r from-yellow-400 to-yellow-500';
    case 'specialized':
      return 'bg-gradient-to-r from-purple-400 to-purple-500';
    default:
      return 'bg-gradient-to-r from-gray-400 to-gray-500';
  }
}