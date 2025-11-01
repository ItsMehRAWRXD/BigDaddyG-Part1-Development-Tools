# 🔐 Azure App Registration Guide for Microsoft Copilot API

## Step-by-Step Setup for Hotmail Authentication

### 1. ✅ Create Azure App Registration

#### Go to Azure Portal
1. Navigate to [Azure Portal](https://portal.azure.com)
2. Sign in with your Hotmail account
3. Go to **Azure Active Directory** > **App registrations**
4. Click **"New registration"**

#### App Registration Settings
- **Name**: `MyCoPilot++ IDE Integration`
- **Supported account types**: `Accounts in any organizational directory and personal Microsoft accounts`
- **Redirect URI**: 
  - Type: `Web`
  - URL: `http://localhost:8080/auth/callback`

### 2. ✅ Configure API Permissions

#### Add Microsoft Graph Permissions
1. Go to **API permissions** in your app
2. Click **"Add a permission"**
3. Select **Microsoft Graph**
4. Add these permissions:
   - `User.Read` (Delegated)
   - `Chat.ReadWrite` (Delegated) - if available
   - `Files.ReadWrite` (Delegated) - if available

#### Add Microsoft Copilot API Permissions
1. Click **"Add a permission"**
2. Select **"APIs my organization uses"**
3. Search for **"Microsoft Copilot"**
4. Add these permissions:
   - `Chat.Send` (Delegated)
   - `Chat.Read` (Delegated)

### 3. ✅ Generate Client Secret

1. Go to **Certificates & secrets**
2. Click **"New client secret"**
3. Description: `MyCoPilot++ IDE Secret`
4. Expires: `24 months` (or your preference)
5. Click **"Add"**
6. **⚠️ IMPORTANT**: Copy the secret value immediately - you won't see it again!

### 4. ✅ Configure Authentication

1. Go to **Authentication**
2. Under **Platform configurations**, click **"Add a platform"**
3. Select **"Single-page application (SPA)"**
4. Add redirect URIs:
   - `http://localhost:8080/auth/callback`
   - `http://localhost:8080/` (for fallback)

### 5. ✅ Update Your IDE Configuration

#### Edit the MSAL Configuration
Open `D:\amazonq-ide\js\ai\msalAuth.js` and update:

```javascript
this.config = {
    auth: {
        clientId: "YOUR_CLIENT_ID_HERE", // From Azure app overview
        authority: "https://login.microsoftonline.com/common",
        clientSecret: "YOUR_CLIENT_SECRET_HERE", // From step 3
        redirectUri: "http://localhost:8080/auth/callback"
    }
};
```

#### Get Your Client ID
1. Go to your app's **Overview** page
2. Copy the **Application (client) ID**
3. Paste it into the `clientId` field

### 6. ✅ Test the Integration

#### Start Your IDE Server
```bash
cd D:\amazonq-ide
node server.js
```

#### Open Your IDE
1. Navigate to `http://localhost:8080`
2. Look for the chat widget in the bottom-right corner
3. Click on it and try sending a message
4. You should see an authentication popup for Microsoft

### 7. ✅ Authentication Flow

#### First Time Setup
1. When you send your first message, you'll see a Microsoft login popup
2. Sign in with your Hotmail account
3. Grant permissions to your app
4. The popup will close and you'll be authenticated

#### Subsequent Usage
- The app will use silent authentication
- No more popups needed
- Tokens will auto-refresh as needed

### 8. ✅ Troubleshooting

#### Common Issues

**"Invalid redirect URI"**
- Make sure the redirect URI in Azure matches exactly: `http://localhost:8080/auth/callback`

**"Insufficient permissions"**
- Check that all required API permissions are granted and admin consent is provided

**"Client secret expired"**
- Generate a new client secret in Azure and update your configuration

**"CORS errors"**
- Make sure your IDE server is running on `localhost:8080`

#### Debug Mode
Check the browser console for detailed authentication logs:
- Look for `[MSAL]` prefixed messages
- Check for any error messages during authentication

### 9. ✅ Security Best Practices

#### Development
- ✅ Use `localhost` for development
- ✅ Store secrets in environment variables (not in code)
- ✅ Use client secrets with reasonable expiration

#### Production
- ❌ Never commit client secrets to version control
- ❌ Don't use `localhost` redirect URIs in production
- ✅ Use environment variables for all sensitive data
- ✅ Consider using certificate-based authentication

### 10. ✅ Environment Variables Setup

Create a `.env` file in your IDE directory:

```env
# Azure App Registration
AZURE_CLIENT_ID=your-client-id-here
AZURE_CLIENT_SECRET=your-client-secret-here
AZURE_TENANT_ID=common
AZURE_REDIRECT_URI=http://localhost:8080/auth/callback

# Microsoft Copilot API
COPILOT_API_ENDPOINT=https://api.copilot.microsoft.com/v1
```

### 11. ✅ Production Deployment

#### Update Redirect URIs
For production deployment, update your Azure app:
1. Go to **Authentication** in Azure
2. Add your production domain:
   - `https://yourdomain.com/auth/callback`
   - `https://yourdomain.com/`

#### Update Configuration
Update `msalAuth.js` to use environment variables:

```javascript
this.config = {
    auth: {
        clientId: process.env.AZURE_CLIENT_ID,
        authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
        clientSecret: process.env.AZURE_CLIENT_SECRET,
        redirectUri: process.env.AZURE_REDIRECT_URI
    }
};
```

## 🎯 Result

Once configured, your MyCoPilot++ IDE will:
- ✅ Authenticate with your Hotmail account
- ✅ Make real calls to Microsoft Copilot API
- ✅ Provide intelligent, context-aware responses
- ✅ Handle token refresh automatically
- ✅ Fall back gracefully if API is unavailable

## 🚀 Ready to Code!

Your agentic copilot is now ready to use the real Microsoft Copilot API with your Hotmail authentication!
