#!/bin/bash
#
# Copyright IBM Corp All Rights Reserved
#
# SPDX-License-Identifier: Apache-2.0
#
# AyurChain Network - Register and Enroll Identities Script

function createRegulatorOrg() {
  echo "Enrolling the CA admin for RegulatorOrg"
  mkdir -p organizations/peerOrganizations/regulator.ayurchain.com/

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/

  fabric-ca-client enroll -u https://admin:adminpw@localhost:7154 --caname ca-regulator --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-7154-ca-regulator.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-7154-ca-regulator.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-7154-ca-regulator.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-7154-ca-regulator.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/config.yaml"

  echo "Registering peer0"
  fabric-ca-client register --caname ca-regulator --id.name peer0 --id.secret peer0pw --id.type peer --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  echo "Registering regulator user"
  fabric-ca-client register --caname ca-regulator --id.name regulatoruser --id.secret regulatoruserpw --id.type client --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  echo "Registering regulator admin"
  fabric-ca-client register --caname ca-regulator --id.name regulatoradmin --id.secret regulatoradminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  echo "Generating the peer0 msp"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:7154 --caname ca-regulator -M "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/msp" --csr.hosts peer0.regulator.ayurchain.com --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/msp/config.yaml"

  echo "Generating the peer0-tls certificates"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:7154 --caname ca-regulator -M "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls" --enrollment.profile tls --csr.hosts peer0.regulator.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/keystore/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/tlscacerts/ca.crt"

  mkdir -p "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/tlsca"
  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/tlsca/tlsca.regulator.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/ca"
  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/peers/peer0.regulator.ayurchain.com/msp/cacerts/"* "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/ca/ca.regulator.ayurchain.com-cert.pem"

  echo "Generating the user msp"
  fabric-ca-client enroll -u https://regulatoruser:regulatoruserpw@localhost:7154 --caname ca-regulator -M "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/User1@regulator.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/User1@regulator.ayurchain.com/msp/config.yaml"

  echo "Generating the org admin msp"
  fabric-ca-client enroll -u https://regulatoradmin:regulatoradminpw@localhost:7154 --caname ca-regulator -M "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/Admin@regulator.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/regulatorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/regulator.ayurchain.com/users/Admin@regulator.ayurchain.com/msp/config.yaml"
}

function createCollectorOrg() {
  echo "Enrolling the CA admin for CollectorOrg"
  mkdir -p organizations/peerOrganizations/collector.ayurchain.com/

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/peerOrganizations/collector.ayurchain.com/

  fabric-ca-client enroll -u https://admin:adminpw@localhost:8054 --caname ca-collector --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-8054-ca-collector.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-8054-ca-collector.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-8054-ca-collector.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-8054-ca-collector.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/config.yaml"

  echo "Registering peer0"
  fabric-ca-client register --caname ca-collector --id.name peer0 --id.secret peer0pw --id.type peer --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  echo "Registering collector user"
  fabric-ca-client register --caname ca-collector --id.name collectoruser --id.secret collectoruserpw --id.type client --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  echo "Registering collector admin"
  fabric-ca-client register --caname ca-collector --id.name collectoradmin --id.secret collectoradminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  echo "Generating the peer0 msp"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:8054 --caname ca-collector -M "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/msp" --csr.hosts peer0.collector.ayurchain.com --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/msp/config.yaml"

  echo "Generating the peer0-tls certificates"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:8054 --caname ca-collector -M "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls" --enrollment.profile tls --csr.hosts peer0.collector.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/keystore/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/tlscacerts/ca.crt"

  mkdir -p "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/tlsca"
  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/tlsca/tlsca.collector.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/ca"
  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/peers/peer0.collector.ayurchain.com/msp/cacerts/"* "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/ca/ca.collector.ayurchain.com-cert.pem"

  echo "Generating the user msp"
  fabric-ca-client enroll -u https://collectoruser:collectoruserpw@localhost:8054 --caname ca-collector -M "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/User1@collector.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/User1@collector.ayurchain.com/msp/config.yaml"

  echo "Generating the org admin msp"
  fabric-ca-client enroll -u https://collectoradmin:collectoradminpw@localhost:8054 --caname ca-collector -M "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/Admin@collector.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/collectorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/collector.ayurchain.com/users/Admin@collector.ayurchain.com/msp/config.yaml"
}

function createProcessorOrg() {
  echo "Enrolling the CA admin for ProcessorOrg"
  mkdir -p organizations/peerOrganizations/processor.ayurchain.com/

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/peerOrganizations/processor.ayurchain.com/

  fabric-ca-client enroll -u https://admin:adminpw@localhost:9054 --caname ca-processor --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-9054-ca-processor.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-9054-ca-processor.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-9054-ca-processor.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-9054-ca-processor.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/config.yaml"

  echo "Registering peer0"
  fabric-ca-client register --caname ca-processor --id.name peer0 --id.secret peer0pw --id.type peer --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  echo "Registering processor user"
  fabric-ca-client register --caname ca-processor --id.name processoruser --id.secret processoruserpw --id.type client --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  echo "Registering processor admin"
  fabric-ca-client register --caname ca-processor --id.name processoradmin --id.secret processoradminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  echo "Generating the peer0 msp"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:9054 --caname ca-processor -M "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/msp" --csr.hosts peer0.processor.ayurchain.com --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/msp/config.yaml"

  echo "Generating the peer0-tls certificates"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:9054 --caname ca-processor -M "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls" --enrollment.profile tls --csr.hosts peer0.processor.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/keystore/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/tlscacerts/ca.crt"

  mkdir -p "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/tlsca"
  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/tlsca/tlsca.processor.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/ca"
  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/peers/peer0.processor.ayurchain.com/msp/cacerts/"* "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/ca/ca.processor.ayurchain.com-cert.pem"

  echo "Generating the user msp"
  fabric-ca-client enroll -u https://processoruser:processoruserpw@localhost:9054 --caname ca-processor -M "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/users/User1@processor.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/users/User1@processor.ayurchain.com/msp/config.yaml"

  echo "Generating the org admin msp"
  fabric-ca-client enroll -u https://processoradmin:processoradminpw@localhost:9054 --caname ca-processor -M "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/users/Admin@processor.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/processorOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/processor.ayurchain.com/users/Admin@processor.ayurchain.com/msp/config.yaml"
}

function createTestingLabOrg() {
  echo "Enrolling the CA admin for TestingLabOrg"
  mkdir -p organizations/peerOrganizations/testinglab.ayurchain.com/

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/

  fabric-ca-client enroll -u https://admin:adminpw@localhost:10054 --caname ca-testinglab --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-10054-ca-testinglab.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-10054-ca-testinglab.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-10054-ca-testinglab.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-10054-ca-testinglab.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/config.yaml"

  echo "Registering peer0"
  fabric-ca-client register --caname ca-testinglab --id.name peer0 --id.secret peer0pw --id.type peer --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  echo "Registering testinglab user"
  fabric-ca-client register --caname ca-testinglab --id.name testinglabuser --id.secret testinglabuserpw --id.type client --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  echo "Registering testinglab admin"
  fabric-ca-client register --caname ca-testinglab --id.name testinglabadmin --id.secret testinglabadminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  echo "Generating the peer0 msp"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:10054 --caname ca-testinglab -M "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/msp" --csr.hosts peer0.testinglab.ayurchain.com --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/msp/config.yaml"

  echo "Generating the peer0-tls certificates"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:10054 --caname ca-testinglab -M "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls" --enrollment.profile tls --csr.hosts peer0.testinglab.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/keystore/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/tlscacerts/ca.crt"

  mkdir -p "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/tlsca"
  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/tlsca/tlsca.testinglab.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/ca"
  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/peers/peer0.testinglab.ayurchain.com/msp/cacerts/"* "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/ca/ca.testinglab.ayurchain.com-cert.pem"

  echo "Generating the user msp"
  fabric-ca-client enroll -u https://testinglabuser:testinglabuserpw@localhost:10054 --caname ca-testinglab -M "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/users/User1@testinglab.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/users/User1@testinglab.ayurchain.com/msp/config.yaml"

  echo "Generating the org admin msp"
  fabric-ca-client enroll -u https://testinglabadmin:testinglabadminpw@localhost:10054 --caname ca-testinglab -M "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/users/Admin@testinglab.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/testinglabOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/testinglab.ayurchain.com/users/Admin@testinglab.ayurchain.com/msp/config.yaml"
}

function createManufacturerOrg() {
  echo "Enrolling the CA admin for ManufacturerOrg"
  mkdir -p organizations/peerOrganizations/manufacturer.ayurchain.com/

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/

  fabric-ca-client enroll -u https://admin:adminpw@localhost:11054 --caname ca-manufacturer --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-11054-ca-manufacturer.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-11054-ca-manufacturer.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-11054-ca-manufacturer.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-11054-ca-manufacturer.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/config.yaml"

  echo "Registering peer0"
  fabric-ca-client register --caname ca-manufacturer --id.name peer0 --id.secret peer0pw --id.type peer --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  echo "Registering manufacturer user"
  fabric-ca-client register --caname ca-manufacturer --id.name manufactureruser --id.secret manufactureruserpw --id.type client --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  echo "Registering manufacturer admin"
  fabric-ca-client register --caname ca-manufacturer --id.name manufactureradmin --id.secret manufactureradminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  echo "Generating the peer0 msp"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:11054 --caname ca-manufacturer -M "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/msp" --csr.hosts peer0.manufacturer.ayurchain.com --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/msp/config.yaml"

  echo "Generating the peer0-tls certificates"
  fabric-ca-client enroll -u https://peer0:peer0pw@localhost:11054 --caname ca-manufacturer -M "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls" --enrollment.profile tls --csr.hosts peer0.manufacturer.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/keystore/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/tlscacerts/ca.crt"

  mkdir -p "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/tlsca"
  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/tlsca/tlsca.manufacturer.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/ca"
  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/peers/peer0.manufacturer.ayurchain.com/msp/cacerts/"* "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/ca/ca.manufacturer.ayurchain.com-cert.pem"

  echo "Generating the user msp"
  fabric-ca-client enroll -u https://manufactureruser:manufactureruserpw@localhost:11054 --caname ca-manufacturer -M "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/users/User1@manufacturer.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/users/User1@manufacturer.ayurchain.com/msp/config.yaml"

  echo "Generating the org admin msp"
  fabric-ca-client enroll -u https://manufactureradmin:manufactureradminpw@localhost:11054 --caname ca-manufacturer -M "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/users/Admin@manufacturer.ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/manufacturerOrg/ca-cert.pem"

  cp "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/msp/config.yaml" "${PWD}/organizations/peerOrganizations/manufacturer.ayurchain.com/users/Admin@manufacturer.ayurchain.com/msp/config.yaml"
}

function createOrderer() {
  echo "Enrolling the CA admin for OrdererOrg"
  mkdir -p organizations/ordererOrganizations/ayurchain.com

  export FABRIC_CA_CLIENT_HOME=${PWD}/organizations/ordererOrganizations/ayurchain.com

  fabric-ca-client enroll -u https://admin:adminpw@localhost:7054 --caname ca-orderer --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  echo 'NodeOUs:
  Enable: true
  ClientOUIdentifier:
    Certificate: cacerts/localhost-7054-ca-orderer.pem
    OrganizationalUnitIdentifier: client
  PeerOUIdentifier:
    Certificate: cacerts/localhost-7054-ca-orderer.pem
    OrganizationalUnitIdentifier: peer
  AdminOUIdentifier:
    Certificate: cacerts/localhost-7054-ca-orderer.pem
    OrganizationalUnitIdentifier: admin
  OrdererOUIdentifier:
    Certificate: cacerts/localhost-7054-ca-orderer.pem
    OrganizationalUnitIdentifier: orderer' > "${PWD}/organizations/ordererOrganizations/ayurchain.com/msp/config.yaml"

  echo "Registering orderer"
  fabric-ca-client register --caname ca-orderer --id.name orderer --id.secret ordererpw --id.type orderer --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  echo "Registering the orderer admin"
  fabric-ca-client register --caname ca-orderer --id.name ordererAdmin --id.secret ordererAdminpw --id.type admin --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  echo "Generating the orderer msp"
  fabric-ca-client enroll -u https://orderer:ordererpw@localhost:7054 --caname ca-orderer -M "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp" --csr.hosts orderer.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/msp/config.yaml" "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/config.yaml"

  echo "Generating the orderer-tls certificates"
  fabric-ca-client enroll -u https://orderer:ordererpw@localhost:7054 --caname ca-orderer -M "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls" --enrollment.profile tls --csr.hosts orderer.ayurchain.com --csr.hosts localhost --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/ca.crt"
  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/signcerts/"* "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.crt"
  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/keystore/"* "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/server.key"

  mkdir -p "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem"

  mkdir -p "${PWD}/organizations/ordererOrganizations/ayurchain.com/msp/tlscacerts"
  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/tls/tlscacerts/"* "${PWD}/organizations/ordererOrganizations/ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem"

  echo "Generating the admin msp"
  fabric-ca-client enroll -u https://ordererAdmin:ordererAdminpw@localhost:7054 --caname ca-orderer -M "${PWD}/organizations/ordererOrganizations/ayurchain.com/users/Admin@ayurchain.com/msp" --tls.certfiles "${PWD}/organizations/fabric-ca/ordererOrg/ca-cert.pem"

  cp "${PWD}/organizations/ordererOrganizations/ayurchain.com/msp/config.yaml" "${PWD}/organizations/ordererOrganizations/ayurchain.com/users/Admin@ayurchain.com/msp/config.yaml"
}

# Main execution
echo "========================================="
echo "AyurChain Network - Identity Registration"
echo "========================================="

createOrderer
createRegulatorOrg
createCollectorOrg
createProcessorOrg
createTestingLabOrg
createManufacturerOrg

echo "========================================="
echo "All identities registered successfully!"
echo "========================================="
