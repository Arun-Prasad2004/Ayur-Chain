# AyurChain - Quick Start Guide

## 🚀 Current Status

✅ **Frontend:** Running on http://localhost:5173/  
✅ **Backend API:** Running on http://localhost:3000/  
⚠️  **Blockchain Network:** Not running (demo mode active)

## 📋 Option 1: Test with Demo Mode (No Blockchain Required)

The frontend and backend are already connected and running in demo mode. You can test the UI immediately:

1. **Open Frontend:** http://localhost:5173/
2. **Login** with demo credentials:
   - User ID: `COL001` (or REG001, PROC001, LAB001, MFG001)
   - Password: Any value
3. **Test Features:**
   - Navigate through dashboards
   - Fill out forms
   - See UI in action

**Note:** In demo mode, data won't persist to blockchain. To get full functionality with actual blockchain storage, proceed to Option 2.

## 📋 Option 2: Start Full Blockchain Network

To connect the backend to actual Hyperledger Fabric blockchain:

### Step 1: Start the Blockchain Network

```powershell
cd "d:\Bailreckoner - Copy\ayurchain\network"

# Start Certificate Authorities
docker-compose -f compose-ca.yaml up -d

# Wait 10 seconds for CAs to initialize
Start-Sleep -Seconds 10

# Create channel and deploy chaincode
.\network.sh up createChannel -c ayurchannel -ca
.\network.sh deployCC -ccn ayurchain -ccp ../chaincode -ccl typescript
```

### Step 2: Register Identities

```powershell
cd "d:\Bailreckoner - Copy\ayurchain\network"
.\scripts\registerIdentities.sh
```

### Step 3: Restart Backend Server

The backend will auto-detect the blockchain network:

```powershell
# Stop current server (Ctrl+C in terminal)
# Then restart:
cd "d:\Bailreckoner - Copy\ayurchain\application"
npm start
```

You should see: `✅ Blockchain connection profile found`

## 🎯 Testing End-to-End Workflow

### Test Scenario: Complete Herb Journey

1. **Login as Regulator** (http://localhost:5173/login?role=regulator)
   - User ID: `REG001`
   - Generate Seal ID: `SEAL-2024-001`
   - Note the PIN displayed

2. **Login as Collector** (http://localhost:5173/login?role=collector)
   - User ID: `COL001`
   - Click "Capture GPS Location"
   - Scan/Enter Seal ID: `SEAL-2024-001`
   - Select Herb: Ashwagandha
   - Quantity: 10 kg
   - Collection Site: "Uttarakhand Himalayas"
   - Click "Create Batch"

3. **Login as Processor** (http://localhost:5173/login?role=processor)
   - User ID: `PROC001`
   - Scan/Enter Seal ID: `SEAL-2024-001`
   - Enter PIN from Step 1
   - Transfer to: `LAB001`
   - Click "Receive & Transfer Batch"

4. **Login as Testing Lab** (http://localhost:5173/login?role=testinglab)
   - User ID: `LAB001`
   - Scan/Enter Seal ID: `SEAL-2024-001`
   - Purity: 98.5%
   - Status: PASS
   - Cert Number: `CERT-2024-001`
   - Click "Upload Quality Report"

5. **Login as Manufacturer** (http://localhost:5173/login?role=manufacturer)
   - User ID: `MFG001`
   - Scan/Enter Seal ID: `SEAL-2024-001`
   - Click "Generate" lot number
   - Set Expiry Date
   - Click "Finalize & Seal Product"

6. **Consumer View** (http://localhost:5173/consumer/scan)
   - Enter Seal ID: `SEAL-2024-001`
   - View complete product journey!

## 🔧 API Endpoints

All endpoints are available at http://localhost:3000/api

### Regulator
- `POST /api/regulator/users` - Register user
- `POST /api/regulator/seals` - Generate seal
- `POST /api/regulator/zones` - Add restricted zone
- `GET /api/regulator/batches` - Get all batches
- `GET /api/regulator/users` - Get all users

### Collector
- `POST /api/collector/batches` - Create herb batch

### Processor
- `POST /api/transfer` - Transfer batch with PIN

### Testing Lab
- `POST /api/testinglab/reports` - Upload quality report

### Manufacturer
- `POST /api/manufacturer/finalize` - Finalize manufacturing

### Public/Consumer
- `GET /api/public/batch/:sealId` - Get consumer view
- `GET /api/batch/:batchId` - Get batch details
- `GET /api/batch/:batchId/history` - Get batch history

### Health
- `GET /health` - Server health check

## 🛠️ Troubleshooting

### Frontend not loading
```powershell
cd "d:\Bailreckoner - Copy\ayurchain\frontend"
npm run dev
```

### Backend not responding
```powershell
cd "d:\Bailreckoner - Copy\ayurchain\application"
npm start
```

### Blockchain network issues
```powershell
cd "d:\Bailreckoner - Copy\ayurchain\network"
.\network.sh down
docker system prune -f
.\network.sh up createChannel -ca
```

### Port already in use
- Frontend (5173): `netstat -ano | findstr :5173` then `taskkill /PID <PID> /F`
- Backend (3000): `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`

## 📊 Architecture

```
┌─────────────────┐
│   Browser UI    │  ← React Frontend (Port 5173)
│  localhost:5173 │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│   Express API   │  ← Node.js Backend (Port 3000)
│  localhost:3000 │
└────────┬────────┘
         │ Fabric SDK
         ▼
┌─────────────────┐
│  Hyperledger    │  ← Blockchain Network
│     Fabric      │     (5 Orgs + Orderer)
└─────────────────┘
```

## 🎉 Success Indicators

✅ Frontend loads at http://localhost:5173/  
✅ Backend responds at http://localhost:3000/health  
✅ Login works with demo credentials  
✅ Forms are interactive and submit  
✅ Navigation between pages works  
✅ GPS location capture works (allow browser permission)

When blockchain is running:
✅ Backend shows "Blockchain connection profile found"  
✅ Create Batch saves to blockchain  
✅ Consumer View shows real data  
✅ Complete traceability works end-to-end

## 📚 Next Steps

1. **Development:**
   - Modify smart contracts in `/chaincode`
   - Update API endpoints in `/application/server.js`
   - Customize UI in `/frontend/src`

2. **Deployment:**
   - Build frontend: `npm run build`
   - Configure production blockchain network
   - Set up HTTPS and domain
   - Deploy to cloud (AWS, Azure, GCP)

3. **Features to Add:**
   - Real QR code scanning (camera access)
   - Interactive maps (Leaflet integration)
   - PDF export for certificates
   - Email notifications
   - Advanced analytics dashboard

---

**Project:** AyurChain  
**Status:** ✅ Frontend & Backend Connected  
**Ready for:** Development & Testing
