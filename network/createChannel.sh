#!/bin/bash

export FABRIC_CFG_PATH=$PWD/../config/
export CORE_PEER_TLS_ENABLED=true
export ORDERER_CA=${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem
export ORDERER_ADMIN_TLS_SIGN_CERT=${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.crt
export ORDERER_ADMIN_TLS_PRIVATE_KEY=${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.key

# Create channel
echo "Creating channel ayurchannel..."
docker exec cli osnadmin channel join --channelID ayurchannel --config-block ./channel-artifacts/ayurchannel.block -o orderer.ayurchain.com:7053 --ca-file "$ORDERER_CA" --client-cert "$ORDERER_ADMIN_TLS_SIGN_CERT" --client-key "$ORDERER_ADMIN_TLS_PRIVATE_KEY"

# Set environment for RegulatorOrg
export CORE_PEER_LOCALMSPID="RegulatorMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/Admin@regulator.ayurchain.com/msp
export CORE_PEER_ADDRESS=peer0.regulator.ayurchain.com:7051

echo "Joining RegulatorOrg peer to channel..."
docker exec cli peer channel join -b ./channel-artifacts/ayurchannel.block

# Set environment for CollectorOrg
export CORE_PEER_LOCALMSPID="CollectorMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/Admin@collector.ayurchain.com/msp
export CORE_PEER_ADDRESS=peer0.collector.ayurchain.com:8051

echo "Joining CollectorOrg peer to channel..."
docker exec cli peer channel join -b ./channel-artifacts/ayurchannel.block

# Set environment for ProcessorOrg
export CORE_PEER_LOCALMSPID="ProcessorMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/processor.ayurchain.com/users/Admin@processor.ayurchain.com/msp
export CORE_PEER_ADDRESS=peer0.processor.ayurchain.com:9051

echo "Joining ProcessorOrg peer to channel..."
docker exec cli peer channel join -b ./channel-artifacts/ayurchannel.block

# Set environment for TestingLabOrg
export CORE_PEER_LOCALMSPID="TestingLabMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/users/Admin@testinglab.ayurchain.com/msp
export CORE_PEER_ADDRESS=peer0.testinglab.ayurchain.com:10051

echo "Joining TestingLabOrg peer to channel..."
docker exec cli peer channel join -b ./channel-artifacts/ayurchannel.block

# Set environment for ManufacturerOrg
export CORE_PEER_LOCALMSPID="ManufacturerMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/users/Admin@manufacturer.ayurchain.com/msp
export CORE_PEER_ADDRESS=peer0.manufacturer.ayurchain.com:11051

echo "Joining ManufacturerOrg peer to channel..."
docker exec cli peer channel join -b ./channel-artifacts/ayurchannel.block

echo "Channel creation and peer joining complete!"
