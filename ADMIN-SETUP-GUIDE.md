# 🔒 Admin Panel Setup Guide

## What You're Getting

Two new secure admin files:
1. **admin-login.html** - Secure login page
2. **admin.html** - Protected admin dashboard

These require Firebase Authentication - only authorized admins can access them.

---

## 🚀 Setup Steps (10 minutes)

### Step 1: Enable Firebase Authentication

1. Go to https://console.firebase.google.com
2. Select your project: **pleasepassthesalt-b576f**
3. Click **"Authentication"** in the left menu
4. Click **"Get started"**
5. Click **"Email/Password"** under "Sign-in method"
6. **Enable** the toggle (turn it ON)
7. Click **"Save"**

---

### Step 2: Create Your Admin Account

1. Still in Authentication, click the **"Users"** tab
2. Click **"Add user"** button
3. **Email:** Your email address (e.g., yourname@gmail.com)
4. **Password:** Create a strong password (save it somewhere safe!)
5. Click **"Add user"**

✅ **You now have admin access!**

---

### Step 3: Upload New Files to Your Site

You need to upload these 2 new files:

1. **admin-login.html** - Download from outputs
2. **admin.html** - Download from outputs

**Upload them to your GitHub repository:**

1. Go to https://github.com/YOUR_USERNAME/pleasepassthesalt
2. Click **"Add file"** → **"Upload files"**
3. Drag both files
4. Commit changes
5. Vercel will auto-deploy (takes 1-2 minutes)

---

### Step 4: Access Your Admin Panel

Once deployed:

1. Go to: **https://pleasepassthesalt.vercel.app/admin-login.html**
2. Enter your email and password
3. Click **"Sign In"**
4. You'll be redirected to the admin dashboard
5. You can now approve/reject stories!

---

## ✅ How It Works

### Login Page (admin-login.html)
- Secure Firebase Authentication
- Only authorized emails can access
- Password protected
- Auto-redirects if already logged in

### Admin Dashboard (admin.html)
- **Protected** - requires login
- Shows pending stories in real-time
- Three actions per story:
  - ✓ **Approve & Publish** - Makes story live
  - ✗ **Reject** - Hides story (stays in database)
  - 🗑 **Delete** - Removes permanently

### Security
- ✅ Only you can access (must be logged in)
- ✅ Firebase handles all authentication
- ✅ Automatically logs out after session expires
- ✅ No one else can approve stories

---

## 🎯 Using Your Admin Panel

### Daily Workflow:

1. **Check for new submissions:**
   - Go to admin-login.html
   - Sign in
   - Dashboard shows pending stories

2. **Review each story:**
   - Read the text
   - Check category
   - Verify no identifying info

3. **Take action:**
   - **Approve** if it's good → Goes live instantly
   - **Reject** if inappropriate → Stays hidden
   - **Delete** if it's spam → Removed forever

4. **Sign out** when done

---

## 📱 Bookmark These URLs

Once deployed, bookmark:
- **Admin Login:** https://pleasepassthesalt.vercel.app/admin-login.html
- **Main Site:** https://pleasepassthesalt.vercel.app

---

## 🔐 Security Best Practices

1. **Never share your password**
2. **Use a strong password** (12+ characters, mix of letters/numbers/symbols)
3. **Sign out** after each session
4. **Don't access** from public/shared computers

### To Add More Admins Later:

1. Go to Firebase Console → Authentication → Users
2. Click "Add user"
3. Enter their email and create password
4. Share login URL with them
5. They use their own email/password to access

---

## 🐛 Troubleshooting

**"Invalid email or password"**
- Double-check your email in Firebase Console → Authentication → Users
- Make sure you're using the exact email you created
- Try resetting password in Firebase Console

**"Redirecting to login page"**
- Your session expired
- Just sign in again

**"Can't see pending stories"**
- Check Firebase Console → Firestore → stories collection
- Make sure stories have `status: "pending"`
- Check browser console (F12) for errors

**"Stories not updating after approval"**
- Refresh the admin page
- Check Firebase Console to verify status changed to "approved"
- Go to main website and hard refresh (Cmd+Shift+R)

---

## ✨ What Happens When You Approve a Story

1. You click **"Approve & Publish"**
2. Story status changes from "pending" → "approved"
3. Story immediately appears on main website
4. Visitors can see it, like it, browse it
5. It stays in Firebase permanently (unless you delete it)

---

## 🎉 You're All Set!

Follow the 4 setup steps above and you'll have:
- ✅ Secure admin login
- ✅ Story moderation dashboard
- ✅ Full control over content
- ✅ Professional admin system

**Setup time:** 10 minutes
**Daily moderation:** 5-10 minutes

---

**Questions?** Test it out and let me know if anything doesn't work!
