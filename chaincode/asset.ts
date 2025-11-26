/*
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AyurChain Asset Definitions
 */

import { Object, Property } from 'fabric-contract-api';

@Object()
export class User {
    @Property()
    public userId: string;

    @Property()
    public userName: string;

    @Property()
    public role: 'REGULATOR' | 'COLLECTOR' | 'PROCESSOR' | 'TESTING_LAB' | 'MANUFACTURER';

    @Property()
    public organizationMSP: string;

    @Property()
    public contactInfo?: string;

    @Property()
    public isActive: boolean;

    @Property()
    public createdAt: string;

    @Property()
    public createdBy: string;
}

@Object()
export class Seal {
    @Property()
    public sealId: string;

    @Property()
    public qrCode: string;

    @Property()
    public pin: string;

    @Property()
    public isUsed: boolean;

    @Property()
    public isPinVerified: boolean;

    @Property()
    public linkedBatchId?: string;

    @Property()
    public createdAt: string;

    @Property()
    public createdBy: string;
}

@Object()
export class GeoLocation {
    @Property()
    public latitude: number;

    @Property()
    public longitude: number;

    @Property()
    public timestamp: string;
}

@Object()
export class QualityReport {
    @Property()
    public reportId: string;

    @Property()
    public testingLabId: string;

    @Property()
    public testDate: string;

    @Property()
    public authenticity: 'PASS' | 'FAIL' | 'PENDING';

    @Property()
    public purityPercentage?: number;

    @Property()
    public contaminants?: string[];

    @Property()
    public reportDocument?: string; // PDF/JSON as base64 or IPFS hash

    @Property()
    public notes?: string;
}

@Object()
export class TransferHistory {
    @Property()
    public fromOrganization: string;

    @Property()
    public toOrganization: string;

    @Property()
    public transferredBy: string;

    @Property()
    public timestamp: string;

    @Property()
    public sealId: string;
}

@Object()
export class HerbBatch {
    @Property()
    public batchId: string;

    @Property()
    public herbName: string;

    @Property()
    public herbScientificName?: string;

    @Property()
    public quantity: number;

    @Property()
    public unit: string;

    @Property()
    public collectorId: string;

    @Property()
    public collectionDate: string;

    @Property()
    public collectionLocation: GeoLocation;

    @Property()
    public collectionRegion: string; // Anonymized region for consumer view

    @Property()
    public photoHash?: string; // IPFS hash or base64

    @Property()
    public sealId: string;

    @Property()
    public currentOwner: string;

    @Property()
    public currentOwnerId: string;

    @Property()
    public currentOwnerMSP: string;

    @Property()
    public status: 'COLLECTED' | 'IN_TRANSIT' | 'PROCESSING' | 'TESTING' | 'TESTING_COMPLETE' | 'MANUFACTURED' | 'ARCHIVED';

    @Property()
    public transferHistory: TransferHistory[];

    @Property()
    public qualityReport?: QualityReport;

    @Property()
    public finalProductLotNumber?: string;

    @Property()
    public manufacturerId?: string;

    @Property()
    public manufactureDate?: string;

    @Property()
    public createdAt: string;

    @Property()
    public updatedAt: string;
}

@Object()
export class RestrictedZone {
    @Property()
    public zoneId: string;

    @Property()
    public zoneName: string;

    @Property()
    public zoneType: 'PROTECTED_FOREST' | 'RESTRICTED_AREA';

    @Property()
    public centerLatitude: number;

    @Property()
    public centerLongitude: number;

    @Property()
    public radiusInMeters: number;

    @Property()
    public isActive: boolean;

    @Property()
    public createdAt: string;
}
