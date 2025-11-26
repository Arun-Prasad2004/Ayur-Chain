# PowerShell script to create channel and join peers

Write-Host "========================================" -ForegroundColor Green
Write-Host "Creating Channel: ayurchannel" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

# Create configtx.yaml first
Write-Host "`nGenerating channel configuration..." -ForegroundColor Yellow

# Create channel genesis block using configtxgen
docker run --rm -v "${PWD}:/work" -w /work hyperledger/fabric-tools:latest configtxgen -profile AyurChainChannel -outputCreateChannelTx ./channel-artifacts/ayurchannel.tx -channelID ayurchannel

# Create genesis block
docker run --rm -v "${PWD}:/work" -w /work hyperledger/fabric-tools:latest configtxgen -profile AyurChainChannel -outputBlock ./channel-artifacts/ayurchannel.block -channelID ayurchannel

Write-Host "`nJoining orderer to channel..." -ForegroundColor Yellow
docker exec cli osnadmin channel join --channelID ayurchannel --config-block /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block -o orderer.ayurchain.com:7053 --ca-file /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem --client-cert /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.crt --client-key /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.key

# Join RegulatorOrg peer
Write-Host "`nJoining RegulatorOrg peer to channel..." -ForegroundColor Yellow
docker exec -e CORE_PEER_LOCALMSPID=RegulatorMSP -e CORE_PEER_ADDRESS=peer0.regulator.ayurchain.com:7051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/regulator.ayurchain.com/users/Admin@regulator.ayurchain.com/msp cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block

# Join CollectorOrg peer
Write-Host "`nJoining CollectorOrg peer to channel..." -ForegroundColor Yellow
docker exec -e CORE_PEER_LOCALMSPID=CollectorMSP -e CORE_PEER_ADDRESS=peer0.collector.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/ca.crt -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/collector.ayurchain.com/users/Admin@collector.ayurchain.com/msp cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block

# Join ProcessorOrg peer
Write-Host "`nJoining ProcessorOrg peer to channel..." -ForegroundColor Yellow
docker exec -e CORE_PEER_LOCALMSPID=ProcessorMSP -e CORE_PEER_ADDRESS=peer0.processor.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/ca.crt -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/processor.ayurchain.com/users/Admin@processor.ayurchain.com/msp cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block

# Join TestingLabOrg peer
Write-Host "`nJoining TestingLabOrg peer to channel..." -ForegroundColor Yellow
docker exec -e CORE_PEER_LOCALMSPID=TestingLabMSP -e CORE_PEER_ADDRESS=peer0.testinglab.ayurchain.com:10051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/ca.crt -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/testinglab.ayurchain.com/users/Admin@testinglab.ayurchain.com/msp cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block

# Join ManufacturerOrg peer
Write-Host "`nJoining ManufacturerOrg peer to channel..." -ForegroundColor Yellow
docker exec -e CORE_PEER_LOCALMSPID=ManufacturerMSP -e CORE_PEER_ADDRESS=peer0.manufacturer.ayurchain.com:11051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/ca.crt -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/manufacturer.ayurchain.com/users/Admin@manufacturer.ayurchain.com/msp cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ayurchannel.block

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "Channel creation and peer joining complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
