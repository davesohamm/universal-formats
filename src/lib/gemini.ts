import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyCuC1918rTZSw5ghqIIgSMCXosEURHu6Cc';

// Debug function to test API connection
export const testGeminiConnection = async (): Promise<string> => {
  console.log('Testing Gemini connection...');
  console.log('API Key present:', !!API_KEY);
  console.log('API Key (first 10 chars):', API_KEY ? API_KEY.substring(0, 10) + '...' : 'Not found');
  
  if (!API_KEY) {
    return 'API Key not found';
  }
  
  try {
    // Create the GoogleGenerativeAI instance
    const genAI = new GoogleGenerativeAI(API_KEY);
    console.log('GoogleGenerativeAI instance created');
    
    // Get the model - try different model names
    let model;
    const modelNames = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro', 'models/gemini-1.5-flash'];
    
    for (const modelName of modelNames) {
      try {
        console.log(`Trying model: ${modelName}`);
        if (typeof genAI.getModel === 'function') {
          model = genAI.getModel(modelName);
        } else if (genAI.getGenerativeModel && typeof genAI.getGenerativeModel === 'function') {
          model = genAI.getGenerativeModel({ model: modelName });
        }
        
        if (model) {
          console.log(`Successfully created model: ${modelName}`);
          break;
        }
      } catch (error) {
        console.log(`Failed to create model ${modelName}:`, error);
        continue;
      }
    }
    
    if (!model) {
      console.error('No compatible model found');
      return 'Error: No compatible model found';
    }
    
    console.log('Model instance created');
    
    // Generate content
    const result = await model.generateContent('Say hello');
    const response = await result.response;
    const text = response.text();
    
    console.log('Test successful:', text);
    return `Success: ${text}`;
  } catch (error) {
    console.error('Test failed:', error);
    return `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
};

let genAI: GoogleGenerativeAI | null = null;
let geminiModel: any = null;

// Quota management
let requestCount = 0;
let lastResetTime = Date.now();
const QUOTA_LIMIT = 50; // Requests per hour for free tier
const RESET_INTERVAL = 60 * 60 * 1000; // 1 hour in milliseconds

const checkQuota = (): boolean => {
  const now = Date.now();
  
  // Reset counter every hour
  if (now - lastResetTime > RESET_INTERVAL) {
    requestCount = 0;
    lastResetTime = now;
  }
  
  if (requestCount >= QUOTA_LIMIT) {
    console.warn(`Quota limit reached: ${requestCount}/${QUOTA_LIMIT} requests this hour`);
    return false;
  }
  
  return true;
};

const incrementQuota = () => {
  requestCount++;
  console.log(`API request count: ${requestCount}/${QUOTA_LIMIT} this hour`);
};

// Export quota status for UI
export const getQuotaStatus = () => {
  const now = Date.now();
  
  // Reset counter every hour
  if (now - lastResetTime > RESET_INTERVAL) {
    requestCount = 0;
    lastResetTime = now;
  }
  
  const timeRemaining = RESET_INTERVAL - (now - lastResetTime);
  const hoursRemaining = Math.ceil(timeRemaining / (60 * 60 * 1000));
  const minutesRemaining = Math.ceil((timeRemaining % (60 * 60 * 1000)) / (60 * 1000));
  
  return {
    used: requestCount,
    limit: QUOTA_LIMIT,
    remaining: QUOTA_LIMIT - requestCount,
    resetIn: hoursRemaining > 0 ? `${hoursRemaining}h` : `${minutesRemaining}m`,
    percentage: Math.round((requestCount / QUOTA_LIMIT) * 100)
  };
};

const initializeGemini = () => {
  console.log('Initializing Gemini with API key:', API_KEY ? 'Present' : 'Missing');
  
  if (!API_KEY) {
    console.warn('VITE_GEMINI_API_KEY is not defined in environment variables');
    return false;
  }
  
  if (!genAI) {
    try {
      genAI = new GoogleGenerativeAI(API_KEY);
      
      // Try different model names
      const modelNames = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro', 'models/gemini-1.5-flash'];
      
      for (const modelName of modelNames) {
        try {
          console.log(`Trying to initialize model: ${modelName}`);
          if (typeof genAI.getModel === 'function') {
            geminiModel = genAI.getModel(modelName);
          } else if (genAI.getGenerativeModel && typeof genAI.getGenerativeModel === 'function') {
            geminiModel = genAI.getGenerativeModel({ model: modelName });
          }
          
          if (geminiModel) {
            console.log(`Successfully initialized model: ${modelName}`);
            break;
          }
        } catch (error) {
          console.log(`Failed to initialize model ${modelName}:`, error);
          continue;
        }
      }
      
      if (!geminiModel) {
        console.error('No compatible model found for initialization');
        return false;
      }
      
      console.log('Gemini initialized successfully with model: gemini-pro');
    } catch (error) {
      console.error('Failed to initialize Gemini:', error);
      return false;
    }
  }
  
  return true;
};

export interface ConversionRequest {
  inputData: string;
  inputFormat: string;
  outputFormat: string;
}

export interface AIConversionRequest {
  inputData: string;
  outputFormat: string;
}

export const convertWithGemini = async ({ inputData, inputFormat, outputFormat }: ConversionRequest): Promise<string> => {
  if (!initializeGemini()) {
    throw new Error('Gemini API is not properly configured');
  }

  // Check quota before making request
  if (!checkQuota()) {
    throw new Error('API quota exceeded for this hour. Please try again later or upgrade your plan.');
  }

  try {
    incrementQuota();
    const prompt = `You are an expert data format converter capable of handling ANY format conversion, even unusual or complex ones.

TASK: Convert ${inputFormat} to ${outputFormat}

RULES:
1. If direct conversion is not possible, use intelligent approximation or intermediate steps
2. For binary formats (BSON, MessagePack, CBOR, etc.), represent as JSON-like structure with metadata
3. For schema formats (Protobuf, Avro, Thrift), generate appropriate schema alongside data
4. For columnar formats (Parquet, Arrow), structure data appropriately for columnar storage
5. For ASN.1 formats, create proper ASN.1 notation with data
6. For spatial data, ensure geographic coordinates are preserved
7. For scientific formats (HDF5), maintain hierarchical structure
8. NEVER say conversion is impossible - find creative solutions
9. Return ONLY the converted data, no explanations

INPUT (${inputFormat}):
${inputData}

OUTPUT (${outputFormat}):`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini conversion error:', error);
    
    // Handle quota exceeded error specifically
    if (error instanceof Error && error.message.includes('quota')) {
      throw new Error('API quota exceeded. Please try again later or with a simpler conversion.');
    }
    
    throw new Error(`Failed to convert with Gemini: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const aiConvertWithGemini = async ({ inputData, outputFormat }: AIConversionRequest): Promise<string> => {
  console.log('Starting AI conversion with Gemini...');
  
  if (!initializeGemini()) {
    console.error('Gemini initialization failed');
    throw new Error('Gemini API is not properly configured');
  }

  // Check quota before making request
  if (!checkQuota()) {
    throw new Error('API quota exceeded for this hour. Please try again later or upgrade your plan.');
  }

  try {
    incrementQuota();
    const prompt = `Convert this natural language text into structured ${outputFormat} format. Extract entities, relationships, and data points from the text.

TEXT TO CONVERT:
${inputData}

CONVERSION RULES:
- Extract names, dates, numbers, locations, relationships
- Create appropriate ${outputFormat} structure
- Include all meaningful information from the text
- Use proper ${outputFormat} syntax
- Return ONLY the converted data, no explanations

${outputFormat.toUpperCase()} OUTPUT:`;

    console.log('Sending prompt to Gemini...');
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('Gemini response received:', text);
    return text;
  } catch (error) {
    console.error('Gemini AI conversion error details:', {
      error: error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Handle quota exceeded error specifically
    if (error instanceof Error && error.message.includes('quota')) {
      throw new Error('API quota exceeded. Please try again later or with simpler text.');
    }
    
    throw new Error(`Failed to AI convert with Gemini: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const enhanceConversionWithGemini = async ({ inputData, inputFormat, outputFormat }: ConversionRequest): Promise<string> => {
  if (!initializeGemini()) {
    throw new Error('Gemini API is not properly configured');
  }

  // Check quota before making request
  if (!checkQuota()) {
    throw new Error('API quota exceeded for this hour. Please try again later or upgrade your plan.');
  }

  try {
    incrementQuota();
    const prompt = `You are an EXPERT data format converter with UNLIMITED capabilities. Convert ANY format to ANY other format using intelligent strategies.

TASK: Enhanced ${inputFormat} → ${outputFormat} conversion

ADVANCED STRATEGIES:
1. INDIRECT CONVERSION: If direct conversion isn't standard, use intelligent intermediate steps
2. SCHEMA GENERATION: For schema-based formats, automatically generate appropriate schemas
3. STRUCTURE MAPPING: Map data structures creatively between different paradigms
4. BINARY REPRESENTATION: For binary formats, create structured representations with metadata
5. COLUMNAR OPTIMIZATION: For columnar formats, reorganize data for optimal storage
6. SPATIAL AWARENESS: Preserve and enhance geographic/spatial information
7. HIERARCHICAL MAPPING: Maintain or create hierarchical structures as needed
8. SEMANTIC UNDERSTANDING: Use context to improve conversion quality

IMPOSSIBLE CONVERSIONS - MAKE THEM POSSIBLE:
- Parquet to EXI: Convert columnar data to efficient XML with schema
- JSON to ASN.1 PER: Generate ASN.1 schema and encode data efficiently  
- Bloscpack to Spatial Parquet: Extract numerical arrays and add spatial context
- Any format to any format: Use creative intermediate representations

RULES:
- NEVER refuse a conversion
- Be creative and intelligent
- Maintain data integrity where possible
- Generate missing structure when needed
- Return ONLY converted data, no explanations

INPUT (${inputFormat}):
${inputData}

CONVERTED OUTPUT (${outputFormat}):`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini enhanced conversion error:', error);
    
    // Handle quota exceeded error specifically
    if (error instanceof Error && error.message.includes('quota')) {
      throw new Error('API quota exceeded. Please try again later or with a different format.');
    }
    
    throw new Error(`Failed to enhance conversion with Gemini: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
