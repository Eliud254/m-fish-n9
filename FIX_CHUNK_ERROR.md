# Fix ChunkLoadError

This error occurs when Next.js dev server chunks get out of sync. Here's how to fix it:

## Quick Fix (Try this first)

1. **Hard refresh your browser:**
   - Windows/Linux: `Ctrl + Shift + R` or `Ctrl + F5`
   - Mac: `Cmd + Shift + R`

2. **If that doesn't work, restart the Next.js dev server:**
   - Stop the server (Ctrl+C)
   - Clear the Next.js cache:
     ```bash
     rm -rf .next
     # Or on Windows:
     rmdir /s .next
     ```
   - Restart:
     ```bash
     npm run dev
     # or
     pnpm dev
     ```

## Why This Happens

- Next.js is rebuilding chunks during hot reload
- Browser cached old chunk references
- Dev server and browser got out of sync

## Prevention

- Don't refresh during hot reload
- Wait for "Compiled successfully" before navigating
- Restart dev server after major code changes
