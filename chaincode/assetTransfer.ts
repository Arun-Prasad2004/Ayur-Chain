/*
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AyurChain Asset Transfer Smart Contract
 */

import { Context, Contract, Info, Returns, Transaction } from 'fabric-contract-api';
import stringify from 'json-stringify-deterministic';
import sortKeysRecursive from 'sort-keys-recursive';
import { User, Seal, HerbBatch, QualityReport, GeoLocation, TransferHistory, RestrictedZone } from './asset';

@Info({ title: 'AyurChainAssetTransfer', description: 'Smart contract for Ayurvedic herb supply chain transparency' })
export class AyurChainAssetTransfer extends Contract {

    // ==========================================
    // HELPER FUNCTIONS
    // ==========================================

    private async getCallerMSP(ctx: Context): Promise<string> {
        return ctx.clientIdentity.getMSPID();
    }

    private async getCallerId(ctx: Context): Promise<string> {
        return ctx.clientIdentity.getID();
    }

    private hasRole(ctx: Context, allowedRoles: string[]): boolean {
        const mspId = ctx.clientIdentity.getMSPID();
        return allowedRoles.some(role => mspId.includes(role));
    }

    private checkRole(ctx: Context, allowedRoles: string[]): void {
        if (!this.hasRole(ctx, allowedRoles)) {
            throw new Error(`Access denied. Required roles: ${allowedRoles.join(', ')}`);
        }
    }

    private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        // Haversine formula to calculate distance in meters
        const R = 6371000; // Earth's radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    private async isInRestrictedZone(ctx: Context, latitude: number, longitude: number): Promise<boolean> {
        const iterator = await ctx.stub.getStateByPartialCompositeKey('ZONE', []);
        const zones: RestrictedZone[] = [];
        
        let result = await iterator.next();
        while (!result.done) {
            const zone: RestrictedZone = JSON.parse(result.value.value.toString());
            if (zone.isActive) {
                const distance = this.calculateDistance(latitude, longitude, zone.centerLatitude, zone.centerLongitude);
                if (distance <= zone.radiusInMeters) {
                    return true;
                }
            }
            result = await iterator.next();
        }
        await iterator.close();
        return false;
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    @Transaction()
    public async InitLedger(ctx: Context): Promise<void> {
        console.info('Initializing AyurChain ledger');
        // Ledger initialization can be done here if needed
    }

    // ==========================================
    // USER MANAGEMENT (Regulator Only)
    // ==========================================

    @Transaction()
    @Returns('string')
    public async RegisterUser(
        ctx: Context,
        userId: string,
        userName: string,
        role: 'REGULATOR' | 'COLLECTOR' | 'PROCESSOR' | 'TESTING_LAB' | 'MANUFACTURER',
        organizationMSP: string,
        contactInfo?: string
    ): Promise<string> {
        // Only Regulator can register users
        this.checkRole(ctx, ['RegulatorOrg']);

        const exists = await this.UserExists(ctx, userId);
        if (exists) {
            throw new Error(`User ${userId} already exists`);
        }

        const user: User = {
            userId,
            userName,
            role,
            organizationMSP,
            contactInfo,
            isActive: true,
            createdAt: new Date().toISOString(),
            createdBy: await this.getCallerId(ctx)
        };

        const userKey = ctx.stub.createCompositeKey('USER', [userId]);
        await ctx.stub.putState(userKey, Buffer.from(stringify(sortKeysRecursive(user))));
        
        return JSON.stringify(user);
    }

    @Transaction(false)
    @Returns('boolean')
    public async UserExists(ctx: Context, userId: string): Promise<boolean> {
        const userKey = ctx.stub.createCompositeKey('USER', [userId]);
        const userJSON = await ctx.stub.getState(userKey);
        return userJSON && userJSON.length > 0;
    }

    @Transaction(false)
    @Returns('string')
    public async GetUser(ctx: Context, userId: string): Promise<string> {
        const userKey = ctx.stub.createCompositeKey('USER', [userId]);
        const userJSON = await ctx.stub.getState(userKey);
        if (!userJSON || userJSON.length === 0) {
            throw new Error(`User ${userId} does not exist`);
        }
        return userJSON.toString();
    }

    @Transaction()
    public async DeactivateUser(ctx: Context, userId: string): Promise<void> {
        this.checkRole(ctx, ['RegulatorOrg']);

        const userJSON = await this.GetUser(ctx, userId);
        const user: User = JSON.parse(userJSON);
        user.isActive = false;

        const userKey = ctx.stub.createCompositeKey('USER', [userId]);
        await ctx.stub.putState(userKey, Buffer.from(stringify(sortKeysRecursive(user))));
    }

    // ==========================================
    // SEAL MANAGEMENT (Regulator Only)
    // ==========================================

    @Transaction()
    @Returns('string')
    public async GenerateSeal(ctx: Context, sealId: string, qrCode: string, pin: string): Promise<string> {
        // Only Regulator can generate seals
        this.checkRole(ctx, ['RegulatorOrg']);

        const exists = await this.SealExists(ctx, sealId);
        if (exists) {
            throw new Error(`Seal ${sealId} already exists`);
        }

        const seal: Seal = {
            sealId,
            qrCode,
            pin, // In production, this should be hashed
            isUsed: false,
            isPinVerified: false,
            createdAt: new Date().toISOString(),
            createdBy: await this.getCallerId(ctx)
        };

        const sealKey = ctx.stub.createCompositeKey('SEAL', [sealId]);
        await ctx.stub.putState(sealKey, Buffer.from(stringify(sortKeysRecursive(seal))));
        
        return JSON.stringify(seal);
    }

    @Transaction(false)
    @Returns('boolean')
    public async SealExists(ctx: Context, sealId: string): Promise<boolean> {
        const sealKey = ctx.stub.createCompositeKey('SEAL', [sealId]);
        const sealJSON = await ctx.stub.getState(sealKey);
        return sealJSON && sealJSON.length > 0;
    }

    @Transaction(false)
    @Returns('string')
    public async GetSeal(ctx: Context, sealId: string): Promise<string> {
        const sealKey = ctx.stub.createCompositeKey('SEAL', [sealId]);
        const sealJSON = await ctx.stub.getState(sealKey);
        if (!sealJSON || sealJSON.length === 0) {
            throw new Error(`Seal ${sealId} does not exist`);
        }
        return sealJSON.toString();
    }

    // ==========================================
    // RESTRICTED ZONE MANAGEMENT (Regulator Only)
    // ==========================================

    @Transaction()
    @Returns('string')
    public async AddRestrictedZone(
        ctx: Context,
        zoneId: string,
        zoneName: string,
        zoneType: 'PROTECTED_FOREST' | 'RESTRICTED_AREA',
        centerLatitude: number,
        centerLongitude: number,
        radiusInMeters: number
    ): Promise<string> {
        this.checkRole(ctx, ['RegulatorOrg']);

        const zone: RestrictedZone = {
            zoneId,
            zoneName,
            zoneType,
            centerLatitude,
            centerLongitude,
            radiusInMeters,
            isActive: true,
            createdAt: new Date().toISOString()
        };

        const zoneKey = ctx.stub.createCompositeKey('ZONE', [zoneId]);
        await ctx.stub.putState(zoneKey, Buffer.from(stringify(sortKeysRecursive(zone))));
        
        return JSON.stringify(zone);
    }

    @Transaction()
    public async DeactivateRestrictedZone(ctx: Context, zoneId: string): Promise<void> {
        this.checkRole(ctx, ['RegulatorOrg']);

        const zoneKey = ctx.stub.createCompositeKey('ZONE', [zoneId]);
        const zoneJSON = await ctx.stub.getState(zoneKey);
        if (!zoneJSON || zoneJSON.length === 0) {
            throw new Error(`Zone ${zoneId} does not exist`);
        }

        const zone: RestrictedZone = JSON.parse(zoneJSON.toString());
        zone.isActive = false;

        await ctx.stub.putState(zoneKey, Buffer.from(stringify(sortKeysRecursive(zone))));
    }

    // ==========================================
    // HERB BATCH CREATION (Collector Only)
    // ==========================================

    @Transaction()
    @Returns('string')
    public async CreateHerbBatch(
        ctx: Context,
        batchId: string,
        herbName: string,
        quantity: number,
        unit: string,
        latitude: number,
        longitude: number,
        collectionRegion: string,
        sealId: string,
        herbScientificName?: string,
        photoHash?: string
    ): Promise<string> {
        // Only Collector can create herb batch
        this.checkRole(ctx, ['CollectorOrg']);

        // Check if batch already exists
        const batchKey = ctx.stub.createCompositeKey('BATCH', [batchId]);
        const batchExists = await ctx.stub.getState(batchKey);
        if (batchExists && batchExists.length > 0) {
            throw new Error(`Batch ${batchId} already exists`);
        }

        // Verify seal exists and is unused
        const sealJSON = await this.GetSeal(ctx, sealId);
        const seal: Seal = JSON.parse(sealJSON);
        
        if (seal.isUsed) {
            throw new Error(`Seal ${sealId} has already been used`);
        }

        // Check if location is in restricted zone
        const inRestrictedZone = await this.isInRestrictedZone(ctx, latitude, longitude);
        if (inRestrictedZone) {
            throw new Error('Collection is not allowed in restricted zones (e.g., protected forests)');
        }

        const collectorId = await this.getCallerId(ctx);
        const collectorMSP = await this.getCallerMSP(ctx);

        const location: GeoLocation = {
            latitude,
            longitude,
            timestamp: new Date().toISOString()
        };

        const batch: HerbBatch = {
            batchId,
            herbName,
            herbScientificName,
            quantity,
            unit,
            collectorId,
            collectionDate: new Date().toISOString(),
            collectionLocation: location,
            collectionRegion,
            photoHash,
            sealId,
            currentOwner: 'CollectorOrg',
            currentOwnerId: collectorId,
            currentOwnerMSP: collectorMSP,
            status: 'COLLECTED',
            transferHistory: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Mark seal as used and link to batch
        seal.isUsed = true;
        seal.linkedBatchId = batchId;
        const sealKey = ctx.stub.createCompositeKey('SEAL', [sealId]);
        await ctx.stub.putState(sealKey, Buffer.from(stringify(sortKeysRecursive(seal))));

        // Save batch
        await ctx.stub.putState(batchKey, Buffer.from(stringify(sortKeysRecursive(batch))));
        
        return JSON.stringify(batch);
    }

    // ==========================================
    // BATCH TRANSFER WITH PIN VERIFICATION
    // ==========================================

    @Transaction()
    @Returns('string')
    public async TransferBatchWithPIN(
        ctx: Context,
        batchId: string,
        pin: string
    ): Promise<string> {
        // Get batch
        const batchKey = ctx.stub.createCompositeKey('BATCH', [batchId]);
        const batchJSON = await ctx.stub.getState(batchKey);
        if (!batchJSON || batchJSON.length === 0) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batch: HerbBatch = JSON.parse(batchJSON.toString());

        // Check if batch is already archived
        if (batch.status === 'ARCHIVED') {
            throw new Error(`Batch ${batchId} is archived and cannot be transferred`);
        }

        // Get seal and verify PIN
        const sealJSON = await this.GetSeal(ctx, batch.sealId);
        const seal: Seal = JSON.parse(sealJSON);

        if (seal.isPinVerified) {
            throw new Error('Seal PIN has already been verified and burned');
        }

        // Verify PIN (in production, use hash comparison)
        if (seal.pin !== pin) {
            throw new Error('Invalid PIN');
        }

        // Determine the new owner based on caller's MSP
        const callerMSP = await this.getCallerMSP(ctx);
        const callerId = await this.getCallerId(ctx);

        let newOwner: string;
        let newStatus: string;

        if (callerMSP.includes('Processor')) {
            newOwner = 'ProcessorOrg';
            newStatus = 'PROCESSING';
        } else if (callerMSP.includes('TestingLab')) {
            newOwner = 'TestingLabOrg';
            newStatus = 'TESTING';
        } else if (callerMSP.includes('Manufacturer')) {
            newOwner = 'ManufacturerOrg';
            newStatus = 'MANUFACTURED';
        } else {
            throw new Error('Only Processor, Testing Lab, or Manufacturer can receive transfers');
        }

        // Record transfer in history
        const transfer: TransferHistory = {
            fromOrganization: batch.currentOwnerMSP,
            toOrganization: callerMSP,
            transferredBy: callerId,
            timestamp: new Date().toISOString(),
            sealId: batch.sealId
        };

        batch.transferHistory.push(transfer);
        batch.currentOwner = newOwner;
        batch.currentOwnerId = callerId;
        batch.currentOwnerMSP = callerMSP;
        batch.status = newStatus as any;
        batch.updatedAt = new Date().toISOString();

        // Burn the PIN
        seal.isPinVerified = true;
        const sealKey = ctx.stub.createCompositeKey('SEAL', [batch.sealId]);
        await ctx.stub.putState(sealKey, Buffer.from(stringify(sortKeysRecursive(seal))));

        // Update batch
        await ctx.stub.putState(batchKey, Buffer.from(stringify(sortKeysRecursive(batch))));

        return JSON.stringify(batch);
    }

    // ==========================================
    // TESTING LAB - UPLOAD QUALITY REPORT
    // ==========================================

    @Transaction()
    @Returns('string')
    public async UploadQualityReport(
        ctx: Context,
        batchId: string,
        reportId: string,
        authenticity: 'PASS' | 'FAIL' | 'PENDING',
        purityPercentage?: number,
        contaminants?: string[],
        reportDocument?: string,
        notes?: string
    ): Promise<string> {
        // Only Testing Lab can upload quality report
        this.checkRole(ctx, ['TestingLabOrg']);

        const batchKey = ctx.stub.createCompositeKey('BATCH', [batchId]);
        const batchJSON = await ctx.stub.getState(batchKey);
        if (!batchJSON || batchJSON.length === 0) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batch: HerbBatch = JSON.parse(batchJSON.toString());

        // Verify the testing lab owns this batch
        if (!batch.currentOwnerMSP.includes('TestingLab')) {
            throw new Error('Only the current owner (Testing Lab) can upload quality report');
        }

        const testingLabId = await this.getCallerId(ctx);

        const report: QualityReport = {
            reportId,
            testingLabId,
            testDate: new Date().toISOString(),
            authenticity,
            purityPercentage,
            contaminants,
            reportDocument,
            notes
        };

        batch.qualityReport = report;
        batch.status = 'TESTING_COMPLETE';
        batch.updatedAt = new Date().toISOString();

        await ctx.stub.putState(batchKey, Buffer.from(stringify(sortKeysRecursive(batch))));

        return JSON.stringify(batch);
    }

    // ==========================================
    // MANUFACTURER - FINALIZE PRODUCT
    // ==========================================

    @Transaction()
    @Returns('string')
    public async FinalizeManufacturing(
        ctx: Context,
        batchId: string,
        finalProductLotNumber: string
    ): Promise<string> {
        // Only Manufacturer can finalize
        this.checkRole(ctx, ['ManufacturerOrg']);

        const batchKey = ctx.stub.createCompositeKey('BATCH', [batchId]);
        const batchJSON = await ctx.stub.getState(batchKey);
        if (!batchJSON || batchJSON.length === 0) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batch: HerbBatch = JSON.parse(batchJSON.toString());

        // Verify the manufacturer owns this batch
        if (!batch.currentOwnerMSP.includes('Manufacturer')) {
            throw new Error('Only the current owner (Manufacturer) can finalize manufacturing');
        }

        const manufacturerId = await this.getCallerId(ctx);

        batch.finalProductLotNumber = finalProductLotNumber;
        batch.manufacturerId = manufacturerId;
        batch.manufactureDate = new Date().toISOString();
        batch.status = 'ARCHIVED';
        batch.updatedAt = new Date().toISOString();

        await ctx.stub.putState(batchKey, Buffer.from(stringify(sortKeysRecursive(batch))));

        return JSON.stringify(batch);
    }

    // ==========================================
    // QUERY FUNCTIONS
    // ==========================================

    @Transaction(false)
    @Returns('string')
    public async GetBatch(ctx: Context, batchId: string): Promise<string> {
        const batchKey = ctx.stub.createCompositeKey('BATCH', [batchId]);
        const batchJSON = await ctx.stub.getState(batchKey);
        if (!batchJSON || batchJSON.length === 0) {
            throw new Error(`Batch ${batchId} does not exist`);
        }
        return batchJSON.toString();
    }

    @Transaction(false)
    @Returns('string')
    public async GetBatchBySealId(ctx: Context, sealId: string): Promise<string> {
        const sealJSON = await this.GetSeal(ctx, sealId);
        const seal: Seal = JSON.parse(sealJSON);

        if (!seal.linkedBatchId) {
            throw new Error(`Seal ${sealId} is not linked to any batch`);
        }

        return await this.GetBatch(ctx, seal.linkedBatchId);
    }

    @Transaction(false)
    @Returns('string')
    public async GetConsumerView(ctx: Context, sealId: string): Promise<string> {
        // Public read-only view for consumers
        const batchJSON = await this.GetBatchBySealId(ctx, sealId);
        const batch: HerbBatch = JSON.parse(batchJSON);

        // Return sanitized data for consumer (hide exact GPS coordinates)
        const consumerView = {
            herbName: batch.herbName,
            herbScientificName: batch.herbScientificName,
            collectionRegion: batch.collectionRegion,
            collectionDate: batch.collectionDate,
            quantity: batch.quantity,
            unit: batch.unit,
            status: batch.status,
            qualityReport: batch.qualityReport ? {
                authenticity: batch.qualityReport.authenticity,
                testDate: batch.qualityReport.testDate,
                purityPercentage: batch.qualityReport.purityPercentage
            } : null,
            transferHistory: batch.transferHistory.map(t => ({
                from: t.fromOrganization,
                to: t.toOrganization,
                timestamp: t.timestamp
            })),
            finalProductLotNumber: batch.finalProductLotNumber,
            manufactureDate: batch.manufactureDate
        };

        return JSON.stringify(consumerView);
    }

    @Transaction(false)
    @Returns('string')
    public async GetAllBatches(ctx: Context): Promise<string> {
        // Regulator can view all batches
        this.checkRole(ctx, ['RegulatorOrg']);

        const allResults = [];
        const iterator = await ctx.stub.getStateByPartialCompositeKey('BATCH', []);
        
        let result = await iterator.next();
        while (!result.done) {
            const strValue = result.value.value.toString();
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            allResults.push(record);
            result = await iterator.next();
        }
        await iterator.close();
        
        return JSON.stringify(allResults);
    }

    @Transaction(false)
    @Returns('string')
    public async GetBatchHistory(ctx: Context, batchId: string): Promise<string> {
        const batchJSON = await this.GetBatch(ctx, batchId);
        const batch: HerbBatch = JSON.parse(batchJSON);
        
        return JSON.stringify(batch.transferHistory);
    }

    @Transaction(false)
    @Returns('string')
    public async GetAllUsers(ctx: Context): Promise<string> {
        // Regulator can view all users
        this.checkRole(ctx, ['RegulatorOrg']);

        const allResults = [];
        const iterator = await ctx.stub.getStateByPartialCompositeKey('USER', []);
        
        let result = await iterator.next();
        while (!result.done) {
            const strValue = result.value.value.toString();
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            allResults.push(record);
            result = await iterator.next();
        }
        await iterator.close();
        
        return JSON.stringify(allResults);
    }
}
