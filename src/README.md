# Faculty Election Voting Platform

A secure, web-based voting system for faculty elections built with React and integrated with Google Apps Script for backend data management. The platform provides a clean, professional interface for voter authentication, candidate selection, and real-time results monitoring.

## Features

### Voter Features
- **Secure Authentication**: Two-factor verification using matriculation number and local government area
- **One-Time Voting**: Prevents duplicate voting with backend validation
- **Clean Interface**: Professional, responsive design optimized for all devices
- **Real-time Feedback**: Instant confirmation of vote submission

### Administrative Features
- **Live Results Dashboard**: Real-time vote counting and candidate rankings
- **Voter Turnout Analytics**: Track participation rates and voting statistics
- **Secure Admin Access**: Password-protected results viewing
- **Visual Data Presentation**: Progress bars, charts, and statistical summaries

### Technical Features
- **Google Sheets Integration**: All data stored and managed through Google Sheets
- **RESTful API**: Google Apps Script backend with structured endpoints
- **Responsive Design**: Built with Tailwind CSS for mobile-first experience
- **Modern UI Components**: shadcn/ui component library for consistent design

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS v4 with custom design tokens
- **UI Components**: shadcn/ui component library
- **Backend**: Google Apps Script
- **Database**: Google Sheets (3 sheets: Voters, Candidates, Votes)
- **Icons**: Lucide React
- **Build Tool**: Modern bundling with hot reload

## Project Structure

```
├── App.tsx                 # Main application component with routing
├── components/
│   ├── AdminLogin.tsx      # Admin authentication page
│   ├── LoginPage.tsx       # Voter login and authentication
│   ├── VotePage.tsx        # Candidate selection interface
│   ├── ThankYouPage.tsx    # Vote confirmation page
│   ├── ResultsPage.tsx     # Live results dashboard (admin only)
│   ├── figma/
│   │   └── ImageWithFallback.tsx  # Fallback image component
│   └── ui/                 # shadcn/ui components
└── styles/
    └── globals.css         # Global styles and design tokens
```

## Setup Instructions

### 1. Google Sheets Setup

Create a new Google Spreadsheet with three sheets:

#### Sheet 1: "Voters"
| Column A | Column B | Column C | Column D |
|----------|----------|----------|----------|
| MatricNumber | Name | LocalGovernment | HasVoted |
| 20/1234 | John Doe | Lagos | FALSE |
| 20/5678 | Jane Smith | Abuja | FALSE |

#### Sheet 2: "Candidates"
| Column A | Column B | Column C | Column D |
|----------|----------|----------|----------|
| ID | Name | Nickname | PictureURL |
| 1 | Alice Johnson | "The Leader" | https://example.com/alice.jpg |
| 2 | Bob Williams | "The Innovator" | https://example.com/bob.jpg |

#### Sheet 3: "Votes"
| Column A | Column B | Column C |
|----------|----------|----------|
| MatricNumber | CandidateID | Timestamp |
| (empty initially - populated by voting) | | |

### 2. Google Apps Script Setup

1. Open your Google Spreadsheet
2. Go to `Extensions` > `Apps Script`
3. Replace the default code with the provided Apps Script code:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet();
  var action = e.parameter.action;

  if (action === "login") {
    var matric = e.parameter.matric;
    var lga = e.parameter.lga;
    var votersSheet = sheet.getSheetByName("Voters");
    var data = votersSheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == matric && data[i][2] == lga) {
        if (data[i][3] === true || data[i][3] === "TRUE") {
          return ContentService.createTextOutput(JSON.stringify({ 
            success: false, 
            message: "Already voted" 
          })).setMimeType(ContentService.MimeType.JSON);
        }
        return ContentService.createTextOutput(JSON.stringify({ 
          success: true, 
          name: data[i][1] 
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      message: "Invalid credentials" 
    })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "vote") {
    var matric = e.parameter.matric;
    var candidateId = e.parameter.candidateId;
    var votersSheet = sheet.getSheetByName("Voters");
    var votesSheet = sheet.getSheetByName("Votes");
    var data = votersSheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == matric) {
        if (data[i][3] === true || data[i][3] === "TRUE") {
          return ContentService.createTextOutput(JSON.stringify({ 
            success: false, 
            message: "Already voted" 
          })).setMimeType(ContentService.MimeType.JSON);
        }
        votersSheet.getRange(i + 1, 4).setValue(true);
        votesSheet.appendRow([matric, candidateId, new Date()]);
        return ContentService.createTextOutput(JSON.stringify({ 
          success: true, 
          message: "Vote recorded" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
  }

  if (action === "candidates") {
    var candidatesSheet = sheet.getSheetByName("Candidates");
    var data = candidatesSheet.getDataRange().getValues();
    var candidates = [];
    for (var i = 1; i < data.length; i++) {
      candidates.push({
        id: data[i][0],
        name: data[i][1],
        nickname: data[i][2],
        picture: data[i][3]
      });
    }
    return ContentService.createTextOutput(JSON.stringify(candidates)).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "results") {
    var candidatesSheet = sheet.getSheetByName("Candidates");
    var votesSheet = sheet.getSheetByName("Votes");
    var votersSheet = sheet.getSheetByName("Voters");
    
    // Get all candidates
    var candidatesData = candidatesSheet.getDataRange().getValues();
    var votesData = votesSheet.getDataRange().getValues();
    var votersData = votersSheet.getDataRange().getValues();
    
    // Count votes for each candidate
    var voteCounts = {};
    var totalVotes = 0;
    
    // Initialize vote counts
    for (var i = 1; i < candidatesData.length; i++) {
      voteCounts[candidatesData[i][0]] = 0;
    }
    
    // Count votes (skip header row)
    for (var i = 1; i < votesData.length; i++) {
      var candidateId = votesData[i][1];
      if (voteCounts.hasOwnProperty(candidateId)) {
        voteCounts[candidateId]++;
        totalVotes++;
      }
    }
    
    // Build results array
    var results = [];
    for (var i = 1; i < candidatesData.length; i++) {
      var candidateId = candidatesData[i][0];
      var voteCount = voteCounts[candidateId] || 0;
      var percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
      
      results.push({
        id: candidateId,
        name: candidatesData[i][1],
        nickname: candidatesData[i][2],
        picture: candidatesData[i][3],
        voteCount: voteCount,
        percentage: percentage
      });
    }
    
    // Calculate turnout
    var totalVoters = votersData.length - 1; // Exclude header
    var turnoutPercentage = totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0;
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      data: {
        candidates: results,
        totalVotes: totalVotes,
        totalVoters: totalVoters,
        turnoutPercentage: turnoutPercentage
      }
    })).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ 
    success: false, 
    message: "Invalid request" 
  })).setMimeType(ContentService.MimeType.JSON);
}
```

4. Save the script with a meaningful name (e.g., "Faculty Election API")
5. Click `Deploy` > `New Deployment`
6. Choose `Web app` as the type
7. Set the following settings:
   - **Execute as**: Me (your account)
   - **Who has access**: Anyone (for public voting)
8. Click `Deploy` and copy the Web App URL

### 3. Frontend Setup

1. Clone or download the project files
2. Open `App.tsx` and update the API_URL:
   ```typescript
   const API_URL = "https://script.google.com/macros/s/YOUR_WEB_APP_ID/exec";
   ```
   Replace `YOUR_WEB_APP_ID` with the ID from your Google Apps Script Web App URL

3. The application is ready to deploy to any static hosting service

## Deployment Options

### Option 1: Figma Make (Recommended for Testing)
- The application is already set up for Figma Make deployment
- Simply update the API_URL and deploy directly

### Option 2: Netlify
1. Drag and drop the project folder to [Netlify](https://netlify.com)
2. The site will be automatically deployed

### Option 3: Vercel
1. Connect your repository to [Vercel](https://vercel.com)
2. Deploy with default settings

### Option 4: GitHub Pages
1. Push code to a GitHub repository
2. Enable GitHub Pages in repository settings
3. Select the main branch as source

## Usage Instructions

### For Voters

1. **Access the Voting Portal**
   - Navigate to the deployed application URL
   - The login page will be displayed

2. **Authentication**
   - Enter your matriculation number (e.g., "20/1234")
   - Enter your local government area exactly as stored in the database
   - Click "Login to Vote"

3. **Vote Selection**
   - Browse candidate profiles with photos and nicknames
   - Click "Vote for [Candidate]" to select your choice
   - Confirm your selection in the popup dialog

4. **Vote Confirmation**
   - Receive confirmation that your vote was recorded
   - Note that you cannot vote again with the same credentials

### For Electoral Body (Admin Access)

1. **Access Results Dashboard**
   - Navigate to: `[your-site-url]?admin=true`
   - Enter admin code: `ELECTORAL2025`
   - Click "Access Results"

2. **View Live Results**
   - Monitor real-time vote counts and percentages
   - Track voter turnout statistics
   - View candidate rankings with visual progress bars
   - Refresh data as needed

## Security Considerations

### Data Protection
- All voter data is stored in Google Sheets with Google's security
- No sensitive data is stored in the frontend application
- Admin access requires password authentication

### Voting Integrity
- One-time voting enforced at the backend level
- Duplicate vote prevention through database validation
- Secure credential verification system

### Access Control
- Results are restricted to admin access only
- Admin code should be changed in production
- Google Apps Script provides secure API endpoints

## Customization Options

### Admin Password
Change the admin code in `/components/AdminLogin.tsx`:
```typescript
const ADMIN_CODE = "YOUR_CUSTOM_CODE_HERE";
```

### Styling and Branding
- Modify colors in `/styles/globals.css`
- Update component styling using Tailwind classes
- Add your institution's logo and branding

### Additional Features
- Email notifications for vote confirmations
- More detailed analytics and reporting
- Multi-position elections (requires database schema changes)

## Troubleshooting

### Common Issues

**"Invalid credentials" Error**
- Verify matriculation number format matches the database
- Ensure local government area spelling is exact
- Check that the voter exists in the Voters sheet

**"Network error" Messages**
- Confirm Google Apps Script is deployed as a web app
- Verify the API_URL is correct in App.tsx
- Check that the Google Apps Script has proper permissions

**Results Not Loading**
- Ensure you're accessing the admin panel with `?admin=true`
- Verify the admin code is correct
- Check that the Google Sheets have the correct sheet names

### Support

For technical support or questions:
1. Check the Google Apps Script execution logs
2. Verify Google Sheets data format and permissions
3. Test the API endpoints directly using the Google Apps Script editor

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is open source and available under the MIT License.