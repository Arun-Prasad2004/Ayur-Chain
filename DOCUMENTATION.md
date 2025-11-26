# AyurChain - Complete Project Documentation

## Smart India Hackathon 2025 Submission

### Problem Statement
The Ayurvedic herb supply chain in India lacks transparency and trust. Consumers cannot verify:
- Authenticity and origin of herbs
- Quality and purity
- Sustainable harvesting practices
- Fair treatment of collectors

### Solution: AyurChain
A permissioned blockchain network using Hyperledger Fabric that creates an immutable "digital passport" for every herb batch from collection to final product.

---

## System Architecture

### 1. Network Components

#### Five Organizations:
1. **RegulatorOrg (Ministry of Ayush)**
   - Role: System administrator and auditor
   - Capabilities: 
     - Register all users
     - Generate tamper-evident seals
     - Define geo-fenced restricted zones
     - Full audit access to all transactions

2. **CollectorOrg (Tribal Communities/Farmers)**
   - Role: Initial herb collectors
   - Capabilities:
     - Create herb batch records
     - Scan pre-registered QR seals
     - GPS-validated collection
     - Photo documentation

3. **ProcessorOrg (Processing Facilities)**
   - Role: Raw herb processing
   - Capabilities:
     - Receive batches via PIN verification
     - Record processing activities
     - Transfer to testing labs

4. **TestingLabOrg (Quality Labs)**
   - Role: Quality assurance and testing
   - Capabilities:
     - Receive batches via PIN
     - Upload test results (PDF/JSON)
     - Certify authenticity and purity

5. **ManufacturerOrg (Product Manufacturers)**
   - Role: Final product creation
   - Capabilities:
     - Receive tested batches
     - Link raw materials to products
     - Archive consumed batches

---

## Key Features

### 1. Tamper-Evident Seals
- **Pre-registration**: Regulator creates seals with unique QR codes
- **Hidden PIN**: Scratch-off one-time PIN for verification
- **Physical-Digital Link**: QR scan + PIN entry proves physical possession
- **PIN Burning**: After verification, PIN is permanently disabled

### 2. Geo-Fencing
- **GPS Capture**: Automatic location recording during collection
- **Restricted Zones**: Pre-defined protected forest areas
- **Validation**: Smart contract prevents batch creation in restricted zones
- **Privacy**: Exact coordinates hidden from consumers, only region shown

### 3. Complete Traceability
- **Immutable History**: Every transfer recorded on blockchain
- **Transfer Chain**: Collector → Processor → Lab → Manufacturer
- **Timestamp**: All events timestamped
- **Ownership**: Clear current owner at each stage

### 4. Quality Assurance
- **Lab Reports**: PDF/JSON documents linked to batches
- **Test Results**: Authenticity, purity, contaminants
- **Pass/Fail**: Clear quality status
- **Verification**: Cannot manufacture without lab approval

### 5. Consumer Transparency
- **Public QR Scan**: Anyone can scan final product
- **Journey Display**: Complete herb journey visible
- **Privacy Protected**: Sensitive data (exact GPS) anonymized
- **Trust Building**: Verifiable claims

---

## Technical Implementation

### Smart Contract Functions

#### Regulator Functions
```javascript
RegisterUser(userId, userName, role, organizationMSP, contactInfo)
GenerateSeal(sealId, qrCode, pin)
AddRestrictedZone(zoneId, zoneName, zoneType, lat, lon, radius)
DeactivateUser(userId)
DeactivateRestrictedZone(zoneId)
GetAllBatches() // Audit view
GetAllUsers()
```

#### Collector Functions
```javascript
CreateHerbBatch(
  batchId, herbName, quantity, unit,
  latitude, longitude, collectionRegion,
  sealId, herbScientificName, photoHash
)
// Validates: GPS not in restricted zone, seal unused
```

#### Universal Transfer Function
```javascript
TransferBatchWithPIN(batchId, pin)
// Verifies: PIN matches, burns PIN, transfers ownership
// Updates: status, ownership, transfer history
```

#### Testing Lab Functions
```javascript
UploadQualityReport(
  batchId, reportId, authenticity,
  purityPercentage, contaminants,
  reportDocument, notes
)
// Updates batch status to TESTING_COMPLETE
```

#### Manufacturer Functions
```javascript
FinalizeManufacturing(batchId, finalProductLotNumber)
// Links batch to final product
// Archives batch (QR permanently disabled)
```

#### Query Functions
```javascript
GetBatch(batchId)
GetBatchBySealId(sealId)
GetConsumerView(sealId) // Sanitized public data
GetBatchHistory(batchId)
UserExists(userId)
SealExists(sealId)
GetUser(userId)
GetSeal(sealId)
```

---

## Data Models

### User
```typescript
{
  userId: string
  userName: string
  role: 'REGULATOR' | 'COLLECTOR' | 'PROCESSOR' | 'TESTING_LAB' | 'MANUFACTURER'
  organizationMSP: string
  contactInfo?: string
  isActive: boolean
  createdAt: string
  createdBy: string
}
```

### Seal
```typescript
{
  sealId: string
  qrCode: string
  pin: string // Hashed in production
  isUsed: boolean
  isPinVerified: boolean
  linkedBatchId?: string
  createdAt: string
  createdBy: string
}
```

### HerbBatch
```typescript
{
  batchId: string
  herbName: string
  herbScientificName?: string
  quantity: number
  unit: string
  collectorId: string
  collectionDate: string
  collectionLocation: GeoLocation
  collectionRegion: string
  photoHash?: string
  sealId: string
  currentOwner: string
  currentOwnerId: string
  currentOwnerMSP: string
  status: 'COLLECTED' | 'IN_TRANSIT' | 'PROCESSING' | 
          'TESTING' | 'TESTING_COMPLETE' | 'MANUFACTURED' | 'ARCHIVED'
  transferHistory: TransferHistory[]
  qualityReport?: QualityReport
  finalProductLotNumber?: string
  manufacturerId?: string
  manufactureDate?: string
  createdAt: string
  updatedAt: string
}
```

### QualityReport
```typescript
{
  reportId: string
  testingLabId: string
  testDate: string
  authenticity: 'PASS' | 'FAIL' | 'PENDING'
  purityPercentage?: number
  contaminants?: string[]
  reportDocument?: string // PDF/JSON base64 or IPFS hash
  notes?: string
}
```

### RestrictedZone
```typescript
{
  zoneId: string
  zoneName: string
  zoneType: 'PROTECTED_FOREST' | 'RESTRICTED_AREA'
  centerLatitude: number
  centerLongitude: number
  radiusInMeters: number
  isActive: boolean
  createdAt: string
}
```

---

## Security Features

### 1. Role-Based Access Control (RBAC)
- Smart contract enforces MSP-based permissions
- Each function checks caller's organization
- Private functions accessible only by authorized orgs

### 2. Cryptographic Security
- TLS for all network communication
- Certificate-based authentication
- MSP (Membership Service Provider) identity management

### 3. PIN Security
- One-time use PINs
- Scratch-off physical security
- PIN burning after verification
- **Production**: Hash PINs with bcrypt before storage

### 4. Geo-Security
- Haversine formula for distance calculation
- Automatic restricted zone validation
- GPS coordinate privacy (consumers see region only)

### 5. Immutability
- Blockchain ledger prevents data tampering
- Complete audit trail
- Archived batches permanently disabled

---

## Workflow Example

### End-to-End Herb Journey

1. **Regulator Setup**
   ```
   - Generates Seal: SEAL001 with QR code and PIN "123456"
   - Defines protected forest: Zone001 (lat/lon + 5km radius)
   - Registers Collector: RAM001
   ```

2. **Collection**
   ```
   - Collector RAM001 uses mobile app
   - Scans QR code SEAL001
   - App captures GPS (28.6139, 77.2090)
   - Validates: NOT in restricted zone ✓
   - Enters: Ashwagandha, 50kg
   - Uploads photo → IPFS hash
   - Creates batch BATCH001 on blockchain
   - Seal marked as "used"
   ```

3. **Processing**
   ```
   - Processor receives physical bag
   - Scans QR code SEAL001
   - App shows batch BATCH001 details
   - Scratches off PIN, enters "123456"
   - Smart contract verifies PIN ✓
   - Ownership transfers to Processor
   - PIN permanently burned
   - Status: PROCESSING
   ```

4. **Testing**
   ```
   - Lab receives bag
   - Scans QR, enters PIN (if re-sealed)
   - Conducts tests
   - Uploads report: Authenticity PASS, Purity 98%
   - Updates blockchain
   - Status: TESTING_COMPLETE
   ```

5. **Manufacturing**
   ```
   - Manufacturer receives tested batch
   - Scans QR, verifies PIN
   - Creates final product LOT-AYU-2025-001
   - Links BATCH001 to lot number
   - Finalizes on blockchain
   - Status: ARCHIVED
   - QR disabled for transfers
   ```

6. **Consumer**
   ```
   - Scans QR on final product
   - Views:
     * Herb: Ashwagandha (Withania somnifera)
     * Region: Uttarakhand
     * Collection: Jan 15, 2025
     * Lab: Authenticity PASS, Purity 98%
     * Manufacturer: XYZ Ayurveda Pvt Ltd
     * Journey: Collector → Processor → Lab → Manufacturer
   ```

---

## Deployment Guide

### Prerequisites
- Ubuntu 20.04+ or similar Linux
- Docker 20.10+
- Docker Compose 1.29+
- Node.js 18+
- Hyperledger Fabric 2.5 binaries

### Step-by-Step Deployment

#### 1. Install Fabric Binaries
```bash
cd ayurchain
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.5
export PATH=$PATH:$PWD/bin
```

#### 2. Start CAs
```bash
cd network
docker-compose -f compose-ca.yaml up -d
# Wait 30 seconds for CAs to initialize
```

#### 3. Generate Crypto Material
```bash
cd scripts
chmod +x registerIdentities.sh
./registerIdentities.sh
```

#### 4. Generate Channel Artifacts
```bash
cd ..
mkdir -p channel-artifacts

configtxgen -profile AyurChainOrdererGenesis \
  -channelID system-channel \
  -outputBlock ./channel-artifacts/genesis.block

configtxgen -profile AyurChainChannel \
  -outputCreateChannelTx ./channel-artifacts/ayurchannel.tx \
  -channelID ayurchannel
```

#### 5. Start Network
```bash
docker-compose -f compose-test-net.yaml up -d
```

#### 6. Create and Join Channel
```bash
# Create channel
export FABRIC_CFG_PATH=$PWD/../config
export ORDERER_CA=${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem
export CORE_PEER_TLS_ENABLED=true

# Join all 5 peers (script in scripts/createChannel.sh)
```

#### 7. Deploy Chaincode
```bash
cd ../chaincode
npm install
npm run build

cd ../network
peer lifecycle chaincode package ayurchain.tar.gz \
  --path ../chaincode \
  --lang node \
  --label ayurchain_1.0

# Install, approve, commit on all orgs
```

#### 8. Start Application Server
```bash
cd ../application
npm install
npm start
# Server runs on http://localhost:3000
```

---

## API Endpoints

### Regulator APIs
```
POST   /api/regulator/users          - Register user
POST   /api/regulator/seals          - Generate seal
POST   /api/regulator/zones          - Add restricted zone
GET    /api/regulator/batches        - Get all batches (audit)
GET    /api/regulator/users          - Get all users
```

### Collector APIs
```
POST   /api/collector/batches        - Create herb batch
```

### Transfer APIs
```
POST   /api/transfer                 - Transfer with PIN
```

### Testing Lab APIs
```
POST   /api/testinglab/reports       - Upload quality report
```

### Manufacturer APIs
```
POST   /api/manufacturer/finalize    - Finalize manufacturing
```

### Public APIs
```
GET    /api/public/batch/:sealId     - Consumer view
GET    /api/batch/:batchId           - Batch details
GET    /api/batch/:batchId/history   - Transfer history
```

---

## Testing

### Sample API Calls

#### 1. Register User
```bash
curl -X POST http://localhost:3000/api/regulator/users \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "COLLECTOR001",
    "userName": "Ram Kumar",
    "role": "COLLECTOR",
    "organizationMSP": "CollectorOrgMSP",
    "contactInfo": "ram@example.com"
  }'
```

#### 2. Generate Seal
```bash
curl -X POST http://localhost:3000/api/regulator/seals \
  -H "Content-Type: application/json" \
  -d '{
    "sealId": "SEAL001",
    "qrCode": "QR-ASH-001",
    "pin": "PIN123456"
  }'
```

#### 3. Create Batch
```bash
curl -X POST http://localhost:3000/api/collector/batches \
  -H "Content-Type: application/json" \
  -d '{
    "batchId": "BATCH001",
    "herbName": "Ashwagandha",
    "quantity": 50,
    "unit": "kg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "collectionRegion": "Uttarakhand",
    "sealId": "SEAL001",
    "herbScientificName": "Withania somnifera"
  }'
```

---

## Production Enhancements

### 1. Security
- Implement bcrypt for PIN hashing
- Add rate limiting
- Implement JWT authentication for API
- Use HSM for key management

### 2. Storage
- Integrate IPFS for photos/documents
- Store only hashes on-chain
- Implement content addressing

### 3. Monitoring
- Prometheus metrics
- Grafana dashboards
- Alert system for anomalies

### 4. Scalability
- Add more peers per organization
- Implement private data collections
- Optimize query patterns

### 5. Mobile Apps
- React Native collector app
- QR scanner with offline support
- GPS integration
- Camera for photo capture

---

## Benefits

### For Collectors
- Fair price through transparency
- Recognition for quality
- Digital identity

### For Consumers
- Verify authenticity
- Know origin
- Trust in quality
- Support sustainable sourcing

### For Manufacturers
- Prove claims
- Build brand trust
- Regulatory compliance
- Supply chain visibility

### For Regulators
- Complete audit trail
- Prevent illegal harvesting
- Monitor quality standards
- Data-driven policy making

---

## License

Apache-2.0

---

## Contact

AyurChain Team  
Smart India Hackathon 2025  
Project Category: Blockchain Solutions for Agriculture
