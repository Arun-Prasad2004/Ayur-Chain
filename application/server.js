/*
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AyurChain Application Server
 * Provides REST API endpoints for interacting with the blockchain
 */

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Blockchain connection status
let blockchainConnected = false;

// Connection profile path
const ccpPath = path.resolve(__dirname, '../network/organizations/peerOrganizations/regulator.ayurchain.com/connection-regulator.json');

// Check if blockchain network is available
function checkBlockchainConnection() {
    try {
        if (fs.existsSync(ccpPath)) {
            blockchainConnected = true;
            console.log('✅ Blockchain connection profile found');
        } else {
            blockchainConnected = false;
            console.log('⚠️  Blockchain network not running - API will work in demo mode');
        }
    } catch (error) {
        blockchainConnected = false;
        console.log('⚠️  Blockchain network not available - API will work in demo mode');
    }
}

checkBlockchainConnection();

// Helper function to get contract
async function getContract(org = 'regulator', userId = 'Admin') {
    if (!blockchainConnected) {
        throw new Error('Blockchain network is not running. Please start the Hyperledger Fabric network first.');
    }
    
    try {
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
        
        const walletPath = path.join(process.cwd(), `wallet-${org}`);
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        const identity = await wallet.get(userId);
        if (!identity) {
            throw new Error(`Identity ${userId} does not exist in the wallet`);
        }

        const gateway = new Gateway();
        await gateway.connect(ccp, {
            wallet,
            identity: userId,
            discovery: { enabled: true, asLocalhost: true }
        });

        const network = await gateway.getNetwork('ayurchannel');
        const contract = network.getContract('ayurchain');

        return { contract, gateway };
    } catch (error) {
        console.error(`Failed to get contract: ${error}`);
        throw error;
    }
}

// =============================================
// REGULATOR ENDPOINTS
// =============================================

// Register User
app.post('/api/regulator/users', async (req, res) => {
    try {
        const { userId, name, role, organization } = req.body;
        
        // Map frontend role names to blockchain MSP
        const mspMap = {
            'collector': 'CollectorOrgMSP',
            'processor': 'ProcessorOrgMSP',
            'testinglab': 'TestingLabOrgMSP',
            'manufacturer': 'ManufacturerOrgMSP'
        };
        
        const organizationMSP = mspMap[role] || organization;
        
        const { contract, gateway } = await getContract('regulator', 'Admin');
        
        const result = await contract.submitTransaction(
            'RegisterUser',
            userId,
            name,
            role.toUpperCase(),
            organizationMSP,
            ''
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'User registered successfully',
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Register user error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Generate Seal
app.post('/api/regulator/seals', async (req, res) => {
    try {
        const { sealId, herbType } = req.body;
        
        // Generate QR code and PIN
        const qrCode = `QR-${sealId}`;
        const pin = Math.random().toString(36).substring(2, 8).toUpperCase();
        
        const { contract, gateway } = await getContract('regulator', 'Admin');
        
        const result = await contract.submitTransaction(
            'GenerateSeal',
            sealId,
            qrCode,
            pin
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Seal generated successfully',
            pin: pin, // Return PIN to display to user
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Generate seal error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Add Restricted Zone
app.post('/api/regulator/zones', async (req, res) => {
    try {
        const { zoneName, latitude, longitude, radiusKm } = req.body;
        
        const zoneId = `ZONE-${Date.now()}`;
        const radiusInMeters = radiusKm * 1000;
        
        const { contract, gateway } = await getContract('regulator', 'Admin');
        
        const result = await contract.submitTransaction(
            'AddRestrictedZone',
            zoneId,
            zoneName,
            'PROTECTED_AREA',
            latitude.toString(),
            longitude.toString(),
            radiusInMeters.toString()
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Restricted zone added successfully',
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Add zone error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get All Batches (Regulator Audit View)
app.get('/api/regulator/batches', async (req, res) => {
    try {
        const { contract, gateway } = await getContract('regulator', 'Admin');
        
        const result = await contract.evaluateTransaction('GetAllBatches');
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get All Users
app.get('/api/regulator/users', async (req, res) => {
    try {
        const { contract, gateway } = await getContract('regulator', 'Admin');
        
        const result = await contract.evaluateTransaction('GetAllUsers');
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =============================================
// COLLECTOR ENDPOINTS
// =============================================

// Create Herb Batch
app.post('/api/collector/batches', async (req, res) => {
    try {
        const {
            sealId,
            herbType,
            quantity,
            unit,
            latitude,
            longitude,
            collectionSite
        } = req.body;
        
        const batchId = `BATCH-${Date.now()}`;
        
        const { contract, gateway } = await getContract('collector', 'User1');
        
        const result = await contract.submitTransaction(
            'CreateHerbBatch',
            batchId,
            herbType,
            quantity.toString(),
            unit,
            latitude.toString(),
            longitude.toString(),
            collectionSite,
            sealId,
            '', // herbScientificName
            ''  // photoHash
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Herb batch created successfully',
            batchId: batchId,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Create batch error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// =============================================
// TRANSFER ENDPOINTS (Processor, Lab, Manufacturer)
// =============================================

// Transfer Batch with PIN
app.post('/api/transfer', async (req, res) => {
    try {
        const { sealId, pin, toUserId, notes } = req.body;
        
        // For now, use processor org - in production, detect from authenticated user
        const { contract, gateway } = await getContract('processor', 'User1');
        
        const result = await contract.submitTransaction(
            'TransferBatchWithPIN',
            sealId,
            pin
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Batch transferred successfully',
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Transfer batch error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// =============================================
// TESTING LAB ENDPOINTS
// =============================================

// Upload Quality Report
app.post('/api/testinglab/reports', async (req, res) => {
    try {
        const {
            sealId,
            purityPercentage,
            authenticityStatus,
            testNotes,
            certificationNumber
        } = req.body;
        
        const reportId = certificationNumber || `REPORT-${Date.now()}`;
        
        const { contract, gateway } = await getContract('testinglab', 'User1');
        
        const result = await contract.submitTransaction(
            'UploadQualityReport',
            sealId,
            reportId,
            authenticityStatus,
            purityPercentage?.toString() || '',
            JSON.stringify([]),
            '',
            testNotes || ''
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Quality report uploaded successfully',
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Upload report error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// =============================================
// MANUFACTURER ENDPOINTS
// =============================================

// Finalize Manufacturing
app.post('/api/manufacturer/finalize', async (req, res) => {
    try {
        const { sealId, lotNumber, expiryDate, manufacturingNotes } = req.body;
        
        const { contract, gateway } = await getContract('manufacturer', 'User1');
        
        const result = await contract.submitTransaction(
            'FinalizeManufacturing',
            sealId,
            lotNumber
        );
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            message: 'Manufacturing finalized successfully',
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        console.error('Finalize manufacturing error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// =============================================
// PUBLIC/CONSUMER ENDPOINTS
// =============================================

// Get Consumer View (by Seal/QR Code)
app.get('/api/public/batch/:sealId', async (req, res) => {
    try {
        const { sealId } = req.params;
        
        const { contract, gateway } = await getContract('regulator', 'User1');
        
        const result = await contract.evaluateTransaction('GetConsumerView', sealId);
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get Batch Details
app.get('/api/batch/:batchId', async (req, res) => {
    try {
        const { batchId } = req.params;
        
        const { contract, gateway } = await getContract('regulator', 'User1');
        
        const result = await contract.evaluateTransaction('GetBatch', batchId);
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get Batch History
app.get('/api/batch/:batchId/history', async (req, res) => {
    try {
        const { batchId } = req.params;
        
        const { contract, gateway } = await getContract('regulator', 'User1');
        
        const result = await contract.evaluateTransaction('GetBatchHistory', batchId);
        
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =============================================
// HEALTH CHECK
// =============================================

app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'AyurChain API is running',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`AyurChain Application Server`);
    console.log(`Running on port ${PORT}`);
    console.log(`========================================`);
});

module.exports = app;
