import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Upload, FileText } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

interface DataInputProps {
  value: string;
  onChange: (value: string) => void;
  format: string;
}

export const DataInput = ({ value, onChange, format }: DataInputProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getPlaceholder = () => {
    switch (format) {
      case "json":
        return `{
  "id": 1001,
  "name": "John Doe",
  "age": 30,
  "email": "john.doe@example.com",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "zipcode": "10001"
  },
  "skills": ["JavaScript", "Python", "React"],
  "active": true,
  "salary": 75000.50
}`;
      
      case "xml":
        return `<?xml version="1.0" encoding="UTF-8"?>
<employee>
  <id>1001</id>
  <name>John Doe</name>
  <age>30</age>
  <email>john.doe@example.com</email>
  <address>
    <street>123 Main St</street>
    <city>New York</city>
    <zipcode>10001</zipcode>
  </address>
  <skills>
    <skill>JavaScript</skill>
    <skill>Python</skill>
    <skill>React</skill>
  </skills>
  <active>true</active>
  <salary>75000.50</salary>
</employee>`;
      
      case "yaml":
        return `id: 1001
name: John Doe
age: 30
email: john.doe@example.com
address:
  street: 123 Main St
  city: New York
  zipcode: "10001"
skills:
  - JavaScript
  - Python
  - React
active: true
salary: 75000.50`;
      
      case "csv":
        return `id,name,age,email,city,salary,active
1001,"John Doe",30,john.doe@example.com,"New York",75000.50,true
1002,"Jane Smith",25,jane.smith@example.com,"Los Angeles",68000.00,true
1003,"Bob Johnson",35,bob.johnson@example.com,"Chicago",82000.75,false`;
      
      case "toml":
        return `id = 1001
name = "John Doe"
age = 30
email = "john.doe@example.com"
active = true
salary = 75000.50

[address]
street = "123 Main St"
city = "New York"
zipcode = "10001"

[skills]
programming = ["JavaScript", "Python", "React"]
languages = ["English", "Spanish"]`;
      
      case "edn":
        return `{:id 1001
 :name "John Doe"
 :age 30
 :email "john.doe@example.com"
 :address {:street "123 Main St"
           :city "New York"
           :zipcode "10001"}
 :skills #{"JavaScript" "Python" "React"}
 :active true
 :salary 75000.50M}`;
      
      case "bson":
        return `{
  "_id": {"$oid": "507f1f77bcf86cd799439011"},
  "name": "John Doe",
  "age": 30,
  "email": "john.doe@example.com",
  "created_at": {"$date": "2023-01-15T09:00:00Z"},
  "skills": ["JavaScript", "Python", "React"],
  "metadata": {"$binary": {"base64": "SGVsbG8gV29ybGQ=", "subType": "00"}}
}`;
      
      case "messagepack":
        return `{
  "user_id": 1001,
  "username": "johndoe",
  "profile": {
    "name": "John Doe",
    "age": 30,
    "preferences": ["dark_mode", "notifications"]
  },
  "stats": {
    "login_count": 150,
    "last_active": 1673784000
  }
}`;
      
      case "cbor":
        return `{
  "sensor_id": "temp_001",
  "timestamp": 1673784000,
  "readings": {
    "temperature": 23.5,
    "humidity": 45.2,
    "pressure": 1013.25
  },
  "location": [40.7128, -74.0060],
  "status": "active"
}`;
      
      case "ubjson":
        return `{
  "format": "ubjson",
  "version": "1.0",
  "data": {
    "numbers": [1, 2, 3, 4, 5],
    "text": "Universal Binary JSON",
    "flag": true,
    "nested": {
      "key": "value"
    }
  }
}`;
      
      case "jsonbinpack":
        return `{
  "compression": "jsonbinpack",
  "schema_id": "user_profile_v1",
  "payload": {
    "id": 12345,
    "name": "Alice Johnson",
    "roles": ["admin", "developer"],
    "config": {
      "theme": "dark",
      "language": "en"
    }
  }
}`;
      
      case "avro":
        return `{
  "namespace": "example.avro",
  "type": "record",
  "name": "User",
  "fields": [
    {"name": "id", "type": "int"},
    {"name": "username", "type": "string"},
    {"name": "email", "type": ["null", "string"], "default": null},
    {"name": "created_at", "type": "long"}
  ],
  "data": {
    "id": 1001,
    "username": "johndoe",
    "email": "john@example.com",
    "created_at": 1673784000000
  }
}`;
      
      case "protobuf_v1":
        return `// Protocol Buffers v1 Example
message Person {
  required string name = 1;
  required int32 id = 2;
  optional string email = 3;
  
  enum PhoneType {
    MOBILE = 0;
    HOME = 1;
    WORK = 2;
  }
  
  message PhoneNumber {
    required string number = 1;
    optional PhoneType type = 2 [default = HOME];
  }
  
  repeated PhoneNumber phone = 4;
}

// Sample data:
{
  "name": "John Doe",
  "id": 1234,
  "email": "jdoe@example.com",
  "phone": [
    {"number": "555-4321", "type": "HOME"}
  ]
}`;
      
      case "protobuf_v2":
        return `// Protocol Buffers v2 Example
syntax = "proto2";

message Employee {
  required int32 id = 1;
  required string name = 2;
  optional string email = 3;
  optional bool active = 4 [default = true];
  
  message Address {
    optional string street = 1;
    optional string city = 2;
    optional string country = 3 [default = "USA"];
  }
  
  optional Address address = 5;
  repeated string skills = 6;
}

// Sample data:
{
  "id": 1001,
  "name": "Jane Smith",
  "email": "jane@company.com",
  "active": true,
  "address": {
    "street": "456 Oak Ave",
    "city": "Boston",
    "country": "USA"
  },
  "skills": ["Python", "Go", "Kubernetes"]
}`;
      
      case "protobuf_v3":
        return `// Protocol Buffers v3 Example
syntax = "proto3";

message Product {
  int32 id = 1;
  string name = 2;
  string description = 3;
  double price = 4;
  bool in_stock = 5;
  
  message Category {
    string name = 1;
    string code = 2;
  }
  
  Category category = 6;
  repeated string tags = 7;
  
  map<string, string> attributes = 8;
}

// Sample data:
{
  "id": 2001,
  "name": "Wireless Headphones",
  "description": "High-quality noise-canceling headphones",
  "price": 299.99,
  "in_stock": true,
  "category": {
    "name": "Electronics",
    "code": "ELEC"
  },
  "tags": ["wireless", "bluetooth", "noise-canceling"],
  "attributes": {
    "brand": "TechCorp",
    "warranty": "2 years",
    "color": "black"
  }
}`;
      
      case "thrift":
        return `// Apache Thrift Example
namespace java com.example

struct Address {
  1: string street
  2: string city
  3: string state
  4: string zipcode
  5: string country = "USA"
}

struct Person {
  1: i32 id
  2: string firstName
  3: string lastName
  4: string email
  5: Address address
  6: list<string> phoneNumbers
  7: map<string, string> metadata
}

// Sample data:
{
  "id": 3001,
  "firstName": "Michael",
  "lastName": "Brown",
  "email": "michael.brown@example.com",
  "address": {
    "street": "789 Pine St",
    "city": "Seattle",
    "state": "WA",
    "zipcode": "98101",
    "country": "USA"
  },
  "phoneNumbers": ["206-555-0123", "206-555-0124"],
  "metadata": {
    "department": "Engineering",
    "hire_date": "2020-03-15"
  }
}`;
      
      case "capnproto":
        return `# Cap'n Proto Schema Example
@0x9eb32e19f86ee174;

struct Person {
  id @0 :UInt32;
  name @1 :Text;
  email @2 :Text;
  age @3 :UInt8;
  
  addresses @4 :List(Address);
  
  struct Address {
    type @0 :Type;
    street @1 :Text;
    city @2 :Text;
    
    enum Type {
      home @0;
      work @1;
      other @2;
    }
  }
}

# Sample data:
{
  "id": 4001,
  "name": "Sarah Wilson",
  "email": "sarah.wilson@example.com",
  "age": 28,
  "addresses": [
    {
      "type": "home",
      "street": "321 Elm Street",
      "city": "Portland"
    },
    {
      "type": "work", 
      "street": "555 Business Ave",
      "city": "Portland"
    }
  ]
}`;
      
      case "flatbuffers":
        return `// FlatBuffers Schema Example
namespace MyGame.Sample;

enum Color:byte { Red = 0, Green, Blue = 2 }

union Equipment { Weapon, Armor }

struct Vec3 {
  x:float;
  y:float;
  z:float;
}

table Monster {
  pos:Vec3;
  mana:short = 150;
  hp:short = 100;
  name:string;
  friendly:bool = false (deprecated);
  inventory:[ubyte];
  color:Color = Blue;
  weapons:[Weapon];
  equipped:Equipment;
  path:[Vec3];
}

// Sample data:
{
  "pos": {"x": 1.0, "y": 2.0, "z": 3.0},
  "mana": 150,
  "hp": 100,
  "name": "Orc",
  "friendly": false,
  "inventory": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  "color": "Red",
  "weapons": [
    {"name": "Sword", "damage": 3}
  ]
}`;
      
      case "parquet":
        return `{
  "metadata": {
    "format": "parquet",
    "schema": "employee_data",
    "compression": "snappy",
    "row_groups": 1
  },
  "schema": {
    "fields": [
      {"name": "id", "type": "int64"},
      {"name": "name", "type": "string"},
      {"name": "department", "type": "string"},
      {"name": "salary", "type": "double"},
      {"name": "hire_date", "type": "date"},
      {"name": "performance_scores", "type": "array<double>"},
      {"name": "is_manager", "type": "boolean"}
    ]
  },
  "data": [
    {
      "id": 1,
      "name": "Alice Johnson",
      "department": "Engineering", 
      "salary": 95000.00,
      "hire_date": "2021-03-15",
      "performance_scores": [8.5, 9.0, 8.8],
      "is_manager": false
    },
    {
      "id": 2,
      "name": "Bob Smith",
      "department": "Marketing",
      "salary": 75000.00, 
      "hire_date": "2020-07-22",
      "performance_scores": [7.2, 7.8, 8.1],
      "is_manager": true
    },
    {
      "id": 3,
      "name": "Carol Davis",
      "department": "Engineering",
      "salary": 88000.00,
      "hire_date": "2022-01-10", 
      "performance_scores": [9.1, 8.9, 9.3],
      "is_manager": false
    }
  ]
}`;
      
      case "arrow":
        return `{
  "schema": {
    "fields": [
      {"name": "id", "type": {"name": "int", "bitWidth": 64}},
      {"name": "name", "type": {"name": "utf8"}},
      {"name": "scores", "type": {"name": "list", "children": [{"name": "item", "type": {"name": "floatingpoint", "precision": "DOUBLE"}}]}},
      {"name": "metadata", "type": {"name": "struct", "children": [{"name": "created", "type": {"name": "timestamp", "unit": "MILLISECOND"}}]}}
    ]
  },
  "batches": [
    {
      "count": 3,
      "columns": [
        {"name": "id", "data": [1001, 1002, 1003]},
        {"name": "name", "data": ["Alice", "Bob", "Charlie"]},
        {"name": "scores", "data": [[95.5, 87.2], [78.9, 92.1], [88.7, 91.3]]},
        {"name": "metadata", "data": [{"created": 1673784000000}, {"created": 1673870400000}, {"created": 1673956800000}]}
      ]
    }
  ]
}`;
      
      case "spatial_parquet":
        return `{
  "metadata": {
    "format": "spatial_parquet",
    "crs": "EPSG:4326",
    "geometry_columns": ["location"],
    "spatial_index": true
  },
  "schema": {
    "fields": [
      {"name": "id", "type": "int64"},
      {"name": "name", "type": "string"},
      {"name": "location", "type": "geometry"},
      {"name": "area_km2", "type": "double"},
      {"name": "city", "type": "string"},
      {"name": "features", "type": "array<string>"},
      {"name": "visitor_count_2023", "type": "int64"},
      {"name": "latitude", "type": "double"},
      {"name": "longitude", "type": "double"}
    ]
  },
  "spatial_data": [
    {
      "id": 1,
      "name": "Central Park",
      "location": {
        "type": "Point",
        "coordinates": [-73.965355, 40.782865],
        "crs": {"type": "name", "properties": {"name": "EPSG:4326"}}
      },
      "area_km2": 3.41,
      "city": "New York",
      "features": ["lake", "playground", "trails", "zoo"],
      "visitor_count_2023": 42000000,
      "latitude": 40.782865,
      "longitude": -73.965355
    },
    {
      "id": 2,
      "name": "Golden Gate Park",
      "location": {
        "type": "Point", 
        "coordinates": [-122.483696, 37.769421],
        "crs": {"type": "name", "properties": {"name": "EPSG:4326"}}
      },
      "area_km2": 4.12,
      "city": "San Francisco",
      "features": ["museum", "garden", "windmill", "buffalo_paddock"],
      "visitor_count_2023": 15000000,
      "latitude": 37.769421,
      "longitude": -122.483696
    }
  ]
}`;
      
      case "hdf5":
        return `{
  "file_format": "HDF5",
  "version": "1.10.6",
  "groups": {
    "/experiment": {
      "attributes": {
        "title": "Climate Data Analysis",
        "created": "2023-01-15T10:30:00Z",
        "researcher": "Dr. Jane Smith"
      },
      "datasets": {
        "temperature": {
          "shape": [365, 24, 100],
          "dtype": "float32",
          "dimensions": ["day", "hour", "station"],
          "units": "celsius",
          "sample_data": [
            [15.2, 16.1, 14.8, 13.9],
            [22.5, 23.1, 21.7, 20.9],
            [18.6, 19.2, 17.8, 16.4]
          ]
        },
        "humidity": {
          "shape": [365, 24, 100],
          "dtype": "float32", 
          "dimensions": ["day", "hour", "station"],
          "units": "percent",
          "sample_data": [
            [65.2, 68.1, 62.8, 60.9],
            [72.5, 75.1, 69.7, 67.9],
            [58.6, 61.2, 55.8, 53.4]
          ]
        }
      }
    }
  }
}`;
      
      case "bloscpack":
        return `{
  "bloscpack_header": {
    "format": "bloscpack",
    "version": "1.0",
    "compression": "zstd",
    "level": 5,
    "shuffle": true,
    "blocksize": 1048576,
    "typesize": 8
  },
  "array_metadata": {
    "dtype": "float64",
    "shape": [10000],
    "ndim": 1,
    "size": 10000,
    "nbytes": 80000,
    "cbytes": 23567,
    "compression_ratio": 3.39
  },
  "numerical_array": [
    1.23456789, 2.34567890, 3.45678901, 4.56789012, 5.67890123,
    6.78901234, 7.89012345, 8.90123456, 9.01234567, 10.12345678,
    11.23456789, 12.34567890, 13.45678901, 14.56789012, 15.67890123,
    16.78901234, 17.89012345, 18.90123456, 19.01234567, 20.12345678,
    21.23456789, 22.34567890, 23.45678901, 24.56789012, 25.67890123,
    26.78901234, 27.89012345, 28.90123456, 29.01234567, 30.12345678
  ],
  "compression_info": {
    "algorithm": "blosc",
    "compressor": "zstd",
    "shuffle": "byte_shuffle",
    "original_size": "80KB",
    "compressed_size": "23KB",
    "speedup": "3.4x faster access"
  }
}`;
      
      case "asn1_ber":
        return `{
  "asn1_schema": {
    "PersonalRecord": {
      "type": "SEQUENCE",
      "components": [
        {"name": "name", "type": "UTF8String"},
        {"name": "age", "type": "INTEGER"},
        {"name": "married", "type": "BOOLEAN"},
        {"name": "children", "type": "SEQUENCE OF UTF8String", "optional": true},
        {"name": "address", "type": "Address"}
      ]
    },
    "Address": {
      "type": "SEQUENCE", 
      "components": [
        {"name": "street", "type": "UTF8String"},
        {"name": "city", "type": "UTF8String"},
        {"name": "country", "type": "UTF8String", "default": "USA"}
      ]
    }
  },
  "ber_data": {
    "name": "John Smith",
    "age": 35,
    "married": true,
    "children": ["Alice", "Bob"],
    "address": {
      "street": "123 Main Street",
      "city": "Anytown",
      "country": "USA"
    }
  },
  "encoding_info": {
    "rules": "BER",
    "constructed": true,
    "definite_length": true
  }
}`;
      
      case "asn1_der":
        return `{
  "asn1_schema": {
    "Certificate": {
      "type": "SEQUENCE",
      "components": [
        {"name": "tbsCertificate", "type": "TBSCertificate"},
        {"name": "signatureAlgorithm", "type": "AlgorithmIdentifier"},
        {"name": "signature", "type": "BIT STRING"}
      ]
    }
  },
  "der_certificate": {
    "tbsCertificate": {
      "version": "v3",
      "serialNumber": "0x1a2b3c4d5e6f7890",
      "signature": {
        "algorithm": "sha256WithRSAEncryption",
        "parameters": null
      },
      "issuer": {
        "commonName": "Example CA",
        "organizationName": "Example Corp",
        "countryName": "US",
        "localityName": "San Francisco",
        "stateOrProvinceName": "California"
      },
      "validity": {
        "notBefore": "2023-01-01T00:00:00Z",
        "notAfter": "2024-01-01T00:00:00Z"
      },
      "subject": {
        "commonName": "example.com",
        "organizationName": "Example Inc",
        "countryName": "US"
      },
      "subjectPublicKeyInfo": {
        "algorithm": "rsaEncryption",
        "keySize": 2048,
        "publicKey": "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA..."
      }
    },
    "signatureAlgorithm": {
      "algorithm": "sha256WithRSAEncryption",
      "parameters": null
    },
    "signature": "3045022100..."
  },
  "encoding_info": {
    "rules": "DER",
    "canonical": true,
    "definite_length": true,
    "sorted_set": true
  }
}`;
      
      case "asn1_per":
        return `{
  "asn1_schema": {
    "MobileSubscriber": {
      "type": "SEQUENCE",
      "constraints": "optimized for minimal size",
      "components": [
        {"name": "imsi", "type": "OCTET STRING", "size": {"min": 8, "max": 8}},
        {"name": "msisdn", "type": "NumericString", "size": {"min": 10, "max": 15}},
        {"name": "serviceProfile", "type": "ServiceProfile"},
        {"name": "location", "type": "LocationInfo", "optional": true}
      ]
    },
    "ServiceProfile": {
      "type": "SEQUENCE",
      "components": [
        {"name": "dataAllowed", "type": "BOOLEAN"},
        {"name": "voiceAllowed", "type": "BOOLEAN"},
        {"name": "roamingAllowed", "type": "BOOLEAN"},
        {"name": "dataSpeed", "type": "ENUMERATED", "values": ["low", "medium", "high", "unlimited"]}
      ]
    }
  },
  "per_data": {
    "imsi": "310410123456789",
    "msisdn": "15551234567",
    "serviceProfile": {
      "dataAllowed": true,
      "voiceAllowed": true,
      "roamingAllowed": false,
      "dataSpeed": "high"
    },
    "location": {
      "cellId": 12345,
      "areaCode": 567,
      "countryCode": 310
    }
  },
  "encoding_info": {
    "rules": "PER",
    "alignment": "canonical",
    "optimization": "space_efficient",
    "size_estimation": "75% smaller than BER"
  }
}`;
      
      case "asn1_oer":
        return `-- ASN.1 OER (Octet Encoding Rules) Example
-- Used in intelligent transportation systems
MapData ::= SEQUENCE {
    timeStamp MinuteOfTheYear OPTIONAL,
    msgIssueRevision MsgCount,
    layerType LayerType OPTIONAL,
    layerID LayerID OPTIONAL,
    intersections IntersectionGeometryList OPTIONAL,
    roadSegments RoadSegmentList OPTIONAL
}

IntersectionGeometry ::= SEQUENCE {
    name DescriptiveName OPTIONAL,
    id IntersectionReferenceID,
    revision MsgCount,
    refPoint Position3D,
    laneWidth LaneWidth OPTIONAL,
    laneSet LaneList
}

-- Sample traffic intersection data:
{
  "timeStamp": 525600,
  "msgIssueRevision": 1,
  "layerType": "intersection",
  "layerID": 1,
  "intersections": [
    {
      "name": "Main St & Oak Ave",
      "id": {
        "region": 0,
        "id": 12001
      },
      "revision": 1,
      "refPoint": {
        "latitude": 40.7589,
        "longitude": -73.9851,
        "elevation": 42.5
      },
      "laneWidth": 366,
      "laneSet": [
        {
          "laneID": 1,
          "directionalUse": "ingressPath",
          "sharedWith": "none"
        }
      ]
    }
  ]
}`;
      
      case "cdr":
        return `// CDR (Common Data Representation) Example
// Used in CORBA for data marshalling
struct CustomerRecord {
    long customer_id;
    string<50> name;
    string<100> email;
    sequence<string<20>> phone_numbers;
    
    struct Address {
        string<100> street;
        string<50> city;
        string<20> postal_code;
        string<50> country;
    } address;
    
    enum Status {ACTIVE, INACTIVE, SUSPENDED};
    Status account_status;
    
    double account_balance;
    boolean premium_member;
};

// Sample data:
{
  "customer_id": 789012,
  "name": "Emily Johnson",
  "email": "emily.johnson@example.com",
  "phone_numbers": ["+1-555-0198", "+1-555-0199"],
  "address": {
    "street": "456 Elm Street, Apt 3B",
    "city": "Springfield",
    "postal_code": "62701",
    "country": "United States"
  },
  "account_status": "ACTIVE",
  "account_balance": 1523.45,
  "premium_member": true
}`;
      
      case "exi":
        return `<?xml version="1.0" encoding="UTF-8"?>
<!-- EXI (Efficient XML Interchange) Example -->
<!-- This would be encoded as binary EXI format -->
<catalog xmlns="http://example.com/catalog"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <product id="P001">
    <name>Smartphone</name>
    <category>Electronics</category>
    <price currency="USD">699.99</price>
    <availability>
      <inStock>true</inStock>
      <quantity>150</quantity>
      <warehouse>West Coast</warehouse>
    </availability>
    <specifications>
      <screen size="6.1" type="OLED"/>
      <memory>
        <ram>8GB</ram>
        <storage>256GB</storage>
      </memory>
      <connectivity>
        <wifi>802.11ac</wifi>
        <bluetooth>5.0</bluetooth>
        <cellular>5G</cellular>
      </connectivity>
    </specifications>
    <tags>
      <tag>premium</tag>
      <tag>5g-ready</tag>
      <tag>fast-charging</tag>
    </tags>
  </product>
</catalog>`;
      
      case "sdxf":
        return `{
  "sdxf_version": "2.1",
  "exchange_info": {
    "format": "Structured Data eXchange Format",
    "timestamp": "2023-12-15T14:30:00Z",
    "source_system": "InventoryDB",
    "target_system": "WarehouseMS",
    "exchange_id": "SDXF-2023-1215-001"
  },
  "schema_definition": {
    "entity": "Product",
    "version": "1.2",
    "fields": [
      {"name": "sku", "type": "string", "required": true, "max_length": 20},
      {"name": "name", "type": "string", "required": true, "max_length": 255},
      {"name": "price", "type": "decimal", "precision": 10, "scale": 2},
      {"name": "categories", "type": "array", "item_type": "string"},
      {"name": "attributes", "type": "object", "schema": "dynamic"}
    ]
  },
  "data_records": [
    {
      "sku": "ELEC-LAPTOP-001",
      "name": "Professional Gaming Laptop",
      "price": 1299.99,
      "categories": ["Electronics", "Computers", "Gaming"],
      "attributes": {
        "brand": "TechCorp",
        "processor": "Intel i7",
        "ram": "16GB",
        "storage": "1TB SSD",
        "graphics": "RTX 4060",
        "warranty_years": 2
      }
    },
    {
      "sku": "BOOK-SCI-042",
      "name": "Introduction to Quantum Physics",
      "price": 79.95,
      "categories": ["Books", "Science", "Physics"],
      "attributes": {
        "author": "Dr. Sarah Chen",
        "isbn": "978-0123456789",
        "pages": 524,
        "publisher": "Academic Press",
        "edition": "3rd"
      }
    }
  ],
  "metadata": {
    "total_records": 2,
    "checksum": "SHA256:a1b2c3d4e5f6...",
    "compression": "gzip",
    "encoding": "UTF-8"
  }
}`;
      
      case "plaintext":
        return `John Smith is 30 years old and works as a software engineer at TechCorp in New York. He has been with the company for 3 years and earns $85,000 annually. His phone number is 555-0123 and his email is john.smith@techcorp.com.`;
      
      default:
        return "Enter your data here...";
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (!file) {
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      toast.error("File size should be less than 50MB");
      return;
    }

    const reader = new FileReader();
    
    // Determine if file is likely binary based on extension or MIME type
    const fileName = file.name.toLowerCase();
    const isBinaryFile = 
      fileName.endsWith('.pdf') ||
      fileName.endsWith('.doc') ||
      fileName.endsWith('.docx') ||
      fileName.endsWith('.xls') ||
      fileName.endsWith('.xlsx') ||
      fileName.endsWith('.ppt') ||
      fileName.endsWith('.pptx') ||
      fileName.endsWith('.zip') ||
      fileName.endsWith('.rar') ||
      fileName.endsWith('.7z') ||
      fileName.endsWith('.tar') ||
      fileName.endsWith('.gz') ||
      fileName.endsWith('.exe') ||
      fileName.endsWith('.dll') ||
      fileName.endsWith('.bin') ||
      fileName.endsWith('.iso') ||
      fileName.endsWith('.img') ||
      file.type.startsWith('image/') ||
      file.type.startsWith('video/') ||
      file.type.startsWith('audio/') ||
      file.type === 'application/octet-stream';

    reader.onload = (e) => {
      const result = e.target?.result;
      let content: string;

      if (isBinaryFile) {
        // For binary files, show as hex representation
        if (typeof result === 'string') {
          content = result;
        } else {
          // Convert ArrayBuffer to hex representation
          const buffer = result as ArrayBuffer;
          const bytes = new Uint8Array(buffer);
          const hex = Array.from(bytes)
            .map(b => b.toString(16).padStart(2, '0'))
            .join(' ');
          
          content = `# Binary file: ${file.name}
# Size: ${file.size} bytes
# Type: ${file.type || 'unknown'}
# Hex representation (first 1000 bytes):
${hex.substring(0, 3000)}${hex.length > 3000 ? '...\n# (truncated - showing first 1000 bytes)' : ''}

# Note: This is a binary file. Use appropriate tools to view the actual content.`;
        }
      } else {
        // For text files, show as-is
        content = result as string;
      }

      onChange(content);
      toast.success(`File "${file.name}" loaded successfully!`);
    };

    reader.onerror = () => {
      toast.error("Failed to read file");
    };

    if (isBinaryFile) {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file, 'UTF-8');
    }
  };

  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      toast.error('File upload not available');
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={triggerFileUpload}
          className="rounded-lg border-border/50 hover:bg-secondary/50 text-xs sm:text-sm h-8 sm:h-9 cursor-pointer"
          type="button"
        >
          <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Upload File
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange(getPlaceholder())}
          className="rounded-lg border-border/50 hover:bg-secondary/50 text-xs sm:text-sm h-8 sm:h-9"
        >
          <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Example
        </Button>
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={getPlaceholder()}
        className="min-h-[180px] sm:min-h-[220px] lg:min-h-[280px] input-elegant resize-none font-mono text-xs sm:text-sm"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="*/*"
        onChange={handleFileUpload}
        className="hidden"
        style={{ display: 'none', position: 'absolute', left: '-9999px' }}
        tabIndex={-1}
      />

      {value && (
        <div className="text-xs sm:text-sm text-muted-foreground">
          {value.length} characters
        </div>
      )}
    </div>
  );
};