/*
 * Enroll Admin and User identities for all organizations
 */

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function enrollAdmin(org, caPort, mspId) {
    try {
        // Create a new CA client
        const caURL = `https://localhost:${caPort}`;
        const ca = new FabricCAServices(caURL, { 
            trustedRoots: [], 
            verify: false 
        });

        // Create a new file system based wallet
        const walletPath = path.join(process.cwd(), `wallet-${org}`);
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // Check if admin already exists
        const adminExists = await wallet.get('Admin');
        if (adminExists) {
            console.log(`✅ Admin identity already exists for ${org}`);
            return;
        }

        // Enroll admin
        const enrollment = await ca.enroll({
            enrollmentID: 'admin',
            enrollmentSecret: 'adminpw'
        });

        const x509Identity = {
            credentials: {
                certificate: enrollment.certificate,
                privateKey: enrollment.key.toBytes(),
            },
            mspId: mspId,
            type: 'X.509',
        };

        await wallet.put('Admin', x509Identity);
        console.log(`✅ Successfully enrolled admin for ${org} and imported to wallet`);

    } catch (error) {
        console.error(`❌ Failed to enroll admin for ${org}:`, error.message);
    }
}

async function enrollUser(org, caPort, mspId) {
    try {
        const caURL = `https://localhost:${caPort}`;
        const ca = new FabricCAServices(caURL, { 
            trustedRoots: [], 
            verify: false 
        });

        const walletPath = path.join(process.cwd(), `wallet-${org}`);
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // Check if user already exists
        const userExists = await wallet.get('User1');
        if (userExists) {
            console.log(`✅ User1 identity already exists for ${org}`);
            return;
        }

        // Check if admin exists
        const adminIdentity = await wallet.get('Admin');
        if (!adminIdentity) {
            console.log(`❌ Admin identity not found for ${org}. Enroll admin first.`);
            return;
        }

        // Build a user object for authenticating with the CA
        const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
        const adminUser = await provider.getUserContext(adminIdentity, 'Admin');

        // Register the user
        const secret = await ca.register({
            enrollmentID: 'User1',
            role: 'client'
        }, adminUser);

        // Enroll the user
        const enrollment = await ca.enroll({
            enrollmentID: 'User1',
            enrollmentSecret: secret
        });

        const x509Identity = {
            credentials: {
                certificate: enrollment.certificate,
                privateKey: enrollment.key.toBytes(),
            },
            mspId: mspId,
            type: 'X.509',
        };

        await wallet.put('User1', x509Identity);
        console.log(`✅ Successfully enrolled User1 for ${org} and imported to wallet`);

    } catch (error) {
        console.error(`❌ Failed to enroll User1 for ${org}:`, error.message);
    }
}

async function main() {
    console.log('========================================');
    console.log('Enrolling Identities for AyurChain');
    console.log('========================================\n');

    const organizations = [
        { name: 'regulator', caPort: 7154, mspId: 'RegulatorMSP' },
        { name: 'collector', caPort: 8054, mspId: 'CollectorMSP' },
        { name: 'processor', caPort: 9054, mspId: 'ProcessorMSP' },
        { name: 'testinglab', caPort: 10054, mspId: 'TestingLabMSP' },
        { name: 'manufacturer', caPort: 11054, mspId: 'ManufacturerMSP' }
    ];

    // Enroll admins first
    console.log('📝 Enrolling Admin identities...\n');
    for (const org of organizations) {
        await enrollAdmin(org.name, org.caPort, org.mspId);
    }

    console.log('\n📝 Enrolling User identities...\n');
    for (const org of organizations) {
        await enrollUser(org.name, org.caPort, org.mspId);
    }

    console.log('\n========================================');
    console.log('✅ Identity enrollment complete!');
    console.log('========================================');
    console.log('\nYou can now use the application with blockchain.');
    console.log('Restart the backend server to use the new identities.\n');
}

main();
