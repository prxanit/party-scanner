# Party Scanner - Bouncer Portal

A mobile-first QR code scanner application for party bouncers to manage attendee check-ins.

## Features

### 1. Home Dashboard
- Two main action buttons:
  - **Scan QR Code** - Opens camera to scan attendee QR codes
  - **View Attendees** - Shows list of all attendees and their status

### 2. QR Scanner
- Uses device camera to scan QR codes
- Real-time validation of codes
- Three possible scan results:
  - **Valid Code** - Code exists and hasn't been scanned yet
  - **Already Scanned** - Code has been previously checked in
  - **Invalid Code** - Code is not in the system
- Confirm button to complete check-in for valid codes
- Prevents duplicate scans

### 3. Attendees List
- Shows all 150 registered attendees
- Live statistics:
  - Total attendees
  - Checked in count
  - Pending count
- Filter options:
  - All attendees
  - Checked in only
  - Pending only
- Search functionality to find specific codes
- Auto-refreshes every 5 seconds
- Color-coded status indicators

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase database:
   - Create a new Supabase project at https://supabase.com
   - Run the SQL script in `lib/create-table.sql` in your Supabase SQL editor
   - Copy your project URL and API keys to `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
     ```

3. Migrate existing data (one-time setup):
   - Start the development server: `npm run dev`
   - Call the migration endpoint: `POST http://localhost:3000/api/migrate`
   - This will import all codes from `public/qrcode/codes.json` into Supabase

4. Run the development server:
```bash
npm run dev
```

5. Open on your mobile device:
   - Connect your mobile device to the same network
   - Navigate to `http://[your-computer-ip]:3000`
   - Or use `localhost:3000` if testing on the same device

## QR Code Generation

The system manages 150 codes from **1200121** to **1215021**.

Each QR code should contain just the code number (e.g., "1200121").

You can use any QR code generator:
- Use the included `qr-generator.html` file
- Or use online tools like qr-code-generator.com

## Database Schema

The application uses Supabase with a single table:

```sql
CREATE TABLE qr_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  scanned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## File Structure

```
app/
├── page.tsx              # Home dashboard
├── scan/
│   └── page.tsx         # QR scanner
├── attendees/
│   └── page.tsx         # Attendees list
└── api/
    ├── codes/
    │   └── route.ts     # Get all codes
    ├── update-code/
    │   └── route.ts     # Update code status
    ├── reset-codes/
    │   └── route.ts     # Reset all codes
    └── migrate/
        └── route.ts     # One-time data migration

lib/
├── supabase.ts          # Supabase client configuration
└── create-table.sql     # Database schema

public/
└── qrcode/
    └── codes.json       # Legacy data (for migration only)
```

## Security Considerations

For production use, consider:
- Move codes.json to a proper database
- Add authentication for bouncers
- Implement audit logs
- Use HTTPS
- Rate limiting the API endpoints

## Browser Requirements

- Modern mobile browser (Chrome, Safari, Firefox)
- Camera permissions must be allowed
- JavaScript enabled

## Troubleshooting

**Camera not working?**
- Ensure camera permissions are granted
- Try using HTTPS (required by some browsers)
- Check if another app is using the camera

**Codes not updating?**
- Check network connection
- Refresh the page
- Verify the API endpoints are accessible

**QR code not scanning?**
- Ensure good lighting
- Hold camera steady
- Try different distance from QR code
- Verify QR code contains only the number
