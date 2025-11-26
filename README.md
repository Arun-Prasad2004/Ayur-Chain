# AyurChain - Transparent Ayurvedic Herb Supply Chain

A Hyperledger Fabric blockchain network for ensuring transparency, authenticity, and traceability in the Ayurvedic herb supply chain.

## Project Overview

AyurChain creates an immutable "digital passport" for every herb batch, tracking it from collection to final product. The system prevents adulteration, ensures sustainable harvesting, and provides consumers with complete transparency.

## Network Architecture

### Organizations
- **RegulatorOrg** (Ministry of Ayush) - Admin and auditor
- **CollectorOrg** - Tribal communities and farmers
- **ProcessorOrg** - Herb processing facilities
- **TestingLabOrg** - Quality testing laboratories
- **ManufacturerOrg** - Final product manufacturers

### Ports Configuration
- **Orderer**: 7050 (main), 7053 (admin), 9443 (operations)
- **RegulatorOrg CA**: 7154, Peer: 7051, Operations: 9444
- **CollectorOrg CA**: 8054, Peer: 8051, Operations: 9445
- **ProcessorOrg CA**: 9054, Peer: 9051, Operations: 9446
- **TestingLabOrg CA**: 10054, Peer: 10051, Operations: 9447
- **ManufacturerOrg CA**: 11054, Peer: 11051, Operations: 9448
- **OrdererOrg CA**: 7054

## Prerequisites

- Docker and Docker Compose
- Hyperledger Fabric binaries v2.5
- Node.js v18+ and npm
- Bash shell (for scripts)

## Installation Steps

### 1. Setup Fabric Binaries

```bash
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.5
export PATH=$PATH:$PWD/bin
export FABRIC_CFG_PATH=$PWD/config
```

### 2. Start Certificate Authorities

```bash
cd ayurchain/network
docker-compose -f compose-ca.yaml up -d
```

Wait for all CAs to be ready (check with `docker ps`).

### 3. Register and Enroll Identities

```bash
cd scripts
chmod +x registerIdentities.sh
./registerIdentities.sh
```

### 4. Generate Genesis Block and Channel Configuration

```bash
# Generate genesis block
configtxgen -profile AyurChainOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block

# Generate channel creation transaction
configtxgen -profile AyurChainChannel -outputCreateChannelTx ./channel-artifacts/ayurchannel.tx -channelID ayurchannel

# Generate anchor peer updates for each org
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/RegulatorOrgMSPanchors.tx -channelID ayurchannel -asOrg RegulatorOrgMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/CollectorOrgMSPanchors.tx -channelID ayurchannel -asOrg CollectorOrgMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/ProcessorOrgMSPanchors.tx -channelID ayurchannel -asOrg ProcessorOrgMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/TestingLabOrgMSPanchors.tx -channelID ayurchannel -asOrg TestingLabOrgMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/ManufacturerOrgMSPanchors.tx -channelID ayurchannel -asOrg ManufacturerOrgMSP
```

### 5. Start the Network

```bash
docker-compose -f compose-test-net.yaml up -d
```

### 6. Create Channel

```bash
# Set environment variables for RegulatorOrg
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="RegulatorOrgMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/Admin@regulator.ayurchain.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Create channel
peer channel create -o localhost:7050 -c ayurchannel -f ./channel-artifacts/ayurchannel.tx --outputBlock ./channel-artifacts/ayurchannel.block --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem
```

### 7. Join All Peers to Channel

```bash
# Join RegulatorOrg
peer channel join -b ./channel-artifacts/ayurchannel.block

# Join CollectorOrg
export CORE_PEER_LOCALMSPID="CollectorOrgMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/Admin@collector.ayurchain.com/msp
export CORE_PEER_ADDRESS=localhost:8051
peer channel join -b ./channel-artifacts/ayurchannel.block

# Repeat for ProcessorOrg, TestingLabOrg, and ManufacturerOrg
# (adjust ports: 9051, 10051, 11051)
```

### 8. Install and Deploy Chaincode

```bash
# Build chaincode
cd ../../chaincode
npm install
npm run build

# Package chaincode
cd ../network
peer lifecycle chaincode package ayurchain.tar.gz --path ../chaincode --lang node --label ayurchain_1.0

# Install on all peers (repeat for each org)
peer lifecycle chaincode install ayurchain.tar.gz

# Approve chaincode for each org
peer lifecycle chaincode approveformyorg -o localhost:7050 --channelID ayurchannel --name ayurchain --version 1.0 --package-id <PACKAGE_ID> --sequence 1 --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Commit chaincode (after all orgs approve)
peer lifecycle chaincode commit -o localhost:7050 --channelID ayurchannel --name ayurchain --version 1.0 --sequence 1 --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt --peerAddresses localhost:8051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/ca.crt
```

## Smart Contract Functions

### Regulator Functions
- `RegisterUser` - Register new users in the network
- `GenerateSeal` - Create tamper-evident seals with QR codes
- `AddRestrictedZone` - Define geo-fenced protected areas
- `GetAllBatches` - Audit view of all herb batches
- `GetAllUsers` - View all registered users

### Collector Functions
- `CreateHerbBatch` - Register new herb collection with GPS validation

### Processor/Lab/Manufacturer Functions
- `TransferBatchWithPIN` - Receive batch ownership with PIN verification
- `UploadQualityReport` - (Testing Lab) Upload test results
- `FinalizeManufacturing` - (Manufacturer) Link to final product

### Public Functions
- `GetConsumerView` - Public view of herb journey (sanitized data)
- `GetBatch` - View batch details
- `GetBatchBySealId` - Query batch by QR code

## Testing the Network

### Initialize Ledger
```bash
peer chaincode invoke -o localhost:7050 --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem -C ayurchannel -n ayurchain --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt -c '{"function":"InitLedger","Args":[]}'
```

### Register a User (as Regulator)
```bash
peer chaincode invoke -o localhost:7050 --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem -C ayurchannel -n ayurchain --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt -c '{"function":"RegisterUser","Args":["collector001","Ram Kumar","COLLECTOR","CollectorOrgMSP","ram@example.com"]}'
```

### Generate Seal (as Regulator)
```bash
peer chaincode invoke -o localhost:7050 --tls --cafile ${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem -C ayurchannel -n ayurchain --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt -c '{"function":"GenerateSeal","Args":["SEAL001","QR-ASHWAGANDHA-001","PIN123456"]}'
```

## Security Features

1. **Role-Based Access Control**: Smart contract enforces organization-specific permissions
2. **PIN Verification**: One-time PINs prevent unauthorized transfers
3. **Geo-Fencing**: Prevents collection in restricted zones
4. **Immutable Audit Trail**: Complete transfer history on blockchain
5. **TLS Communication**: All network traffic encrypted

## Production Considerations

1. **PIN Storage**: Hash PINs before storing (use bcrypt or similar)
2. **IPFS Integration**: Store photos/documents on IPFS, keep hashes on-chain
3. **Private Data Collections**: Consider using for sensitive information
4. **Monitoring**: Set up Prometheus/Grafana for network monitoring
5. **Backup**: Regular backup of ledger data

## Troubleshooting

### Check Docker Containers
```bash
docker ps -a
docker logs <container_name>
```

### Check Chaincode Logs
```bash
docker logs peer0.regulator.ayurchain.com
```

### Network Cleanup
```bash
docker-compose -f compose-test-net.yaml down
docker-compose -f compose-ca.yaml down
docker volume prune -f
docker network prune -f
```

## License

Apache-2.0

## Support

For Smart India Hackathon queries, contact the AyurChain team.
